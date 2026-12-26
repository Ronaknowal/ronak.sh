"""python test_episodic.py : checks of deal.py, spice.py, train.py and score.py on the processor (a few minutes)."""
import os

import numpy as np
import torch
import torch.nn.functional as F

import slow
from deal import DEALS, card_batches, chance_of_a_near_rival, name_batches
from exact import exact_one_shot
from glyphs import make_glyphs, sample_episodes
from near import groups_of_four
from score import dealt, exam, one_shot
from spice import card
from train import NUMBERS, Bank, cards_loss, features, load_encoder, names_loss, pairs_loss, train

torch.set_num_threads(1)


def near(a, b, limit):
    gap = float(np.abs(np.asarray(a, float) - np.asarray(b, float)).max())
    assert gap < limit, gap


def test_deals():
    a = card_batches(np.random.default_rng(3), DEALS["3 cards, 5-way 1 + 7"], 50)
    b = card_batches(np.random.default_rng(3), DEALS["1 card, 15-way 1 + 7"], 50)
    assert np.array_equal(a[0], b[0]) and np.array_equal(a[1], b[1]), "three cards and one card: the same 120 drawings"
    for name, plan in DEALS.items():
        signs, who = card_batches(np.random.default_rng(4), plan, 20)
        assert signs.shape == who.shape == (20, 120)
        for s, w in zip(signs, who):
            assert len(set(zip(s, w))) == 120 and len(set(s)) == plan["cards"] * plan["ways"], name
    signs, who = name_batches(np.random.default_rng(5), 130)
    assert len(set(zip(signs[:60].ravel(), who[:60].ravel()))) == 7200, "one pass uses every drawing once"
    rng = np.random.default_rng(6)
    met = np.mean([(rng.permutation(359)[:14] < 3).any() for _ in range(40000)])
    near(met, chance_of_a_near_rival(15), 0.006)


def test_groups():
    groups = np.arange(360).reshape(90, 4)
    kept = {}
    for how in ("together", "spread"):
        plan = dict(DEALS["3 cards, 5-way 1 + 7"], groups=how)
        signs, who = card_batches(np.random.default_rng(7), plan, 60, groups=groups)
        cards = signs.reshape(60, 3, 5, 8)[..., 0]
        kept[how] = np.sort(signs, 1), np.sort(cards.reshape(60, 15), 1)
        mates = [(c // 4 == c[i] // 4).sum() - 1 for step in cards for c in step for i in range(5)]
        assert np.isclose(np.mean(mates), 2.4 if how == "together" else 0.4), np.mean(mates)
    assert np.array_equal(kept["together"][1], kept["spread"][1]), "the same 15 signs in both deals"


def test_spice():
    names, pinch = ["cumin", "mustard", "vanilla", "caraway"], np.array([2.0, 2.0])
    _, _, _, pull = card(names, pinch, "cumin")
    for axis in (0, 1):
        step = 1e-5 * np.eye(2)[axis]
        slope = (card(names, pinch + step, "cumin")[2] - card(names, pinch - step, "cumin")[2]) / 2e-5
        near(-slope, pull.sum(0)[axis], 1e-7)


def test_losses():
    """Fast against slow, one encoder of a bank of two."""
    bank = Bank([1, 2], 360, "cpu")
    out = torch.randn(2, 120, NUMBERS) * 0.2
    none = torch.zeros(2, 1)
    v = out[1].double().numpy()
    for name, plan in DEALS.items():
        signs = torch.as_tensor(np.stack([card_batches(np.random.default_rng(s), plan, 1)[0][0] for s in (1, 2)]))
        for form in ("plain", "cosine"):
            here = dict(plan, form=form)
            four = [plan[k] for k in ("cards", "ways", "shots", "queries")]
            near(cards_loss(bank, out, here, none)[1].item(), slow.by_cards(v, *four, cosine=form == "cosine"), 2e-5)
            near(pairs_loss(bank, out, signs, here, none)[1].item(), slow.by_pairs(v, signs[1].numpy(), form == "cosine"), 2e-5)
        if plan["shots"] == 5:
            near(cards_loss(bank, out, dict(here, used=1), none + .1)[1].item(), slow.by_cards(v, *four, cosine=True, used=1, smoothing=.1), 2e-5)
    columns, bias = bank.values["columns"][1].detach().double().numpy(), bank.values["bias"][1].detach().double().numpy()
    near(names_loss(bank, out, signs, dict(form="plain"), none)[1].item(), slow.by_names(v, signs[1].numpy(), columns, bias), 2e-5)
    # The name of a sign off the card gets no slope at all.
    plan = dict(DEALS["3 cards, 5-way 1 + 7"], form="plain", only_card=True)
    signs = torch.as_tensor(np.stack([card_batches(np.random.default_rng(s), plan, 1)[0][0] for s in (1, 2)]))
    slope = torch.autograd.grad(names_loss(bank, out, signs, plan, none).sum(), bank.values["columns"])[0]
    off = np.setdiff1d(np.arange(360), signs[0].numpy())
    assert (slope[0, off] == 0).all() and (slope[0, signs[0]] != 0).any()


def test_ordinary_pytorch(images):
    """Bank of one, plain names: the same as nn.Module, nn.functional and torch.optim.Adam."""
    steps, rate = 12, 0.004
    bank, _ = train(images[None], np.arange(360), dict(kind="names", form="plain"), [5], steps, rate)
    start = Bank([5], 360, "cpu")
    layers = []
    for i in range(3):
        conv = torch.nn.Conv2d(1 if i == 0 else 32, 32, 3, padding=1, bias=False)
        conv.weight.data = start.values[f"conv{i}"][0].detach().clone()
        layers += [conv, torch.nn.BatchNorm2d(32), torch.nn.ReLU(), torch.nn.MaxPool2d(2)]
    net, head = torch.nn.Sequential(*layers, torch.nn.Flatten()), torch.nn.Linear(NUMBERS, 360)
    head.weight.data, head.bias.data = start.values["columns"][0].detach().clone(), torch.zeros(360)
    adam = torch.optim.Adam([*net.parameters(), *head.parameters()], rate)
    signs, who = name_batches(np.random.default_rng([9, 5]), steps)
    warm = steps // 10
    for t in range(steps):
        for g in adam.param_groups:
            g["lr"] = rate * ((t + 1) / warm if t < warm else 0.5 + 0.5 * np.cos(np.pi * (t - warm) / (steps - warm)))
        x = torch.as_tensor(images[signs[t], who[t]]).float()[:, None] / 255
        loss = F.cross_entropy(head(net(x)), torch.as_tensor(signs[t]))
        adam.zero_grad(); loss.backward(); adam.step()
    near(head.weight.detach(), bank.values["columns"][0].detach(), 2e-3)
    near(net[0].weight.detach(), bank.values["conv0"][0].detach(), 2e-3)
    net.eval()
    x = images[400:420, :2]
    theirs = net(torch.as_tensor(x).flatten(0, 1).float()[:, None] / 255).detach()
    near(F.normalize(theirs, dim=1), F.normalize(features(bank, x[None])[0], dim=1), 0.02)


def test_side_by_side(images):
    """Alone or in a bank: the same encoder. And smoothing, decay and shifts belong to their own encoder."""
    plan = dict(DEALS["3 cards, 5-way 1 + 7"], kind="cards", form="cosine", shifted=2)
    two, _ = train(np.stack([images, images]), np.arange(360), plan, [5, 6], 6, [.004, .03], [0, .2], [0, .1])
    one, _ = train(images[None], np.arange(360), plan, [6], 6, .03, .2, .1)
    for name in ("conv0", "conv2", "sharp"):
        near(two.values[name][1].detach(), one.values[name][0].detach(), 1e-4)
    file = "saved-for-the-test.npz"
    np.savez(file, **one.weights(0))
    again = features(load_encoder(file), images[None, :5])
    os.remove(file)
    near(again, features(one, images[None, :5]), 1e-6)


def test_scores(world):
    table = features(Bank([3], 360, "cpu"), world.images[None])[0]
    signs = np.arange(440, 480)
    unit = F.normalize(table, dim=1)
    ours = one_shot(unit.view(600, 40, -1)[signs][:, :20], [5, 20])
    first = unit.view(600, 40, -1)[:, :20].reshape(12000, -1).numpy()
    near(ours, exact_one_shot(first, signs, 20, [5, 20])[0], 1e-5)
    cards = sample_episodes(world, np.random.default_rng(1), signs, 60, 5, 5, 10, writers=np.arange(20))
    mine = dealt(unit, cards)
    slow_way = []
    for s, q in zip(cards.support, cards.query):
        means = np.array([slow.unit(unit[list(r)].numpy().mean(0)) for r in s])
        slow_way.append(np.mean([[(((unit[i].numpy() - means) ** 2).sum(1).argmin() == n) for i in q[n]] for n in range(5)]))
    near(mine, slow_way, 0.0201)
    near(mine.mean(), np.mean(slow_way), 0.001)
    all_scores = exam(table, world, np.arange(440, 600))
    assert set(all_scores) == {"5-way 1-shot", "20-way 1-shot", "5-way 5-shot", "20-way 5-shot", "one script, 5-way 1-shot", "new writers, 20-way 1-shot"}
    assert all(0.05 < v < 1 for v in all_scores.values()), all_scores


def test_near_groups(world):
    groups = groups_of_four(world)
    assert np.array_equal(np.sort(groups.ravel()), np.arange(360))


if __name__ == "__main__":
    test_deals()
    test_groups()
    test_spice()
    test_losses()
    drawn = make_glyphs(0, writers=40)
    assert np.array_equal(drawn.images[:, :20], make_glyphs(0).images), "more writers leave the first 20 unchanged"
    test_ordinary_pytorch(drawn.images)
    test_side_by_side(drawn.images)
    test_scores(drawn)
    test_near_groups(drawn)
    print("all tests passed")
