"""python -B test_siamese.py"""
import itertools
import numpy as np
import torch
from newts import album
from linear_rival import apply_map, learn_map
from pose_rule import dark_spots, rule_table
from twin import Encoder, distances, embed, error_rates, pair_loss, table
from verify import count, in_short_list, one_visit, pond_size, right_card


def test_one_network_is_symmetric():
    torch.manual_seed(3)
    net, x = Encoder().eval(), album(5, 2, 7)[0]
    assert sum(p.numel() for p in net.parameters()) == 47168
    z = embed(net, x); d = table(z, z)
    assert np.allclose(np.linalg.norm(z, axis=1), 1, atol=1e-6)
    assert np.allclose(d, d.T, atol=1e-6) and np.allclose(np.diag(d), 0, atol=1e-6)


def test_linear_map():
    pictures = album(120, 6, 11)[0]
    centre, w = learn_map(pictures)
    v = dark_spots(pictures).reshape(120, 6, -1) - centre; z = (v @ w)[:, :, :3]
    inside = lambda a: np.mean([np.var(a[:, :, j], axis=1, ddof=1).mean() / np.var(a[:, :, j].mean(1), ddof=1) for j in range(3)])
    assert inside(z) < inside(v[:, :, 400:403])      # along the first directions one newt varies less, compared with newts
    assert np.allclose(np.linalg.norm(apply_map(centre, w, pictures, 12), axis=2), 1)


def test_loss_by_hand():
    d = torch.tensor([[0, .2, .5, 1.2], [.2, 0, .9, .7], [.5, .9, 0, .4], [1.2, .7, .4, 0]])
    newt = torch.tensor([0, 0, 1, 1])
    pull = (2 * .2 ** 2 + 2 * .4 ** 2) / 4
    far = np.array([.5, 1.2, .9, .7])                # each of the four different pairs stands twice in the table
    push = np.maximum(0, 1 - far) ** 2
    assert np.isclose(pair_loss(d, newt, "all").item(), pull + push.mean())
    assert np.isclose(pair_loss(d, newt, "pushing").item(), pull + push[push > 0].mean())
    assert np.isclose(pair_loss(d, newt, "nearest").item(), pull + np.mean([.25, .09, .25, .09]))
    level = torch.full((8, 8), 0.5); who = torch.arange(4).repeat_interleave(2)
    assert np.isclose(pair_loss(level, who, "nearest").item(), 0.5)      # all distances 1/2: loss 1/2


def test_gradient_reaches_the_weights_from_both_photos():
    net, x = Encoder(), torch.randn(4, 1, 24, 40)
    out = net(x); pair_loss(distances(out, out), torch.tensor([0, 0, 1, 1])).backward()
    assert all(p.grad is not None and torch.isfinite(p.grad).all() for p in net.parameters())


def test_error_rates():
    rng = np.random.default_rng(0); s, o = rng.normal(0, 1, 400), rng.normal(2, 1, 900)
    auc, eer, cut = error_rates(s, o)
    assert np.isclose(auc, (s[:, None] < o[None]).mean())
    assert abs((s > cut).mean() - (o <= cut).mean()) < 0.01 and abs(eer - (s > cut).mean()) < 0.01


def test_wriggle_changes_only_the_bend():
    a, newts = album(3, 2, 5); b, again = album(3, 2, 5, 3.2); c, _ = album(3, 2, 5, 0.0)
    assert np.array_equal(newts, again) and np.array_equal(a, c) and not np.array_equal(a, b)
    assert np.abs(a[..., 11:13, 19:21] - b[..., 11:13, 19:21]).mean() < np.abs(a - b).mean()   # the middle hardly moves


def test_pond():
    assert (60 * 50 / 20, 60 * 50 / 15, 60 * 50 / 30) == (150, 200, 100) and pond_size(100, 100, 40) == 101 * 101 / 41 - 1
    d = np.array([[.1, .5, .9], [.6, .8, .9], [.4, .9, .2]]); own = np.array([0, 1, -1])
    assert count(d, own, 0.5) == (2, 1) and in_short_list(d, own, 1) == 1 and in_short_list(d, own, 2) == 2
    small, own = one_visit(np.random.default_rng(1).random((400, 200)), np.arange(200), np.repeat(np.arange(200), 2), np.random.default_rng(2))
    assert small.shape == (100, 100) and (own >= 0).sum() == 40


def test_right_card_counts_all_boxes():
    d, own = np.random.default_rng(4).random((6, 6)), np.arange(6)
    for n in (2, 3, 4):
        wins = [d[i, i] < min(d[i, j] for j in c) for i in range(6) for c in itertools.combinations([j for j in range(6) if j != i], n - 1)]
        assert np.isclose(right_card(d, own, n), np.mean(wins))


def test_hand_rule_finds_the_card():
    x, _ = album(6, 2, 11)
    d = rule_table(x[:, 1], x[:, 0])
    assert (d.argmin(1) == np.arange(6)).all() and (d >= -1e-6).all()


if __name__ == "__main__":
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]
    for name, test in tests: test(); print("ok", name)
    print(len(tests), "tests passed")
