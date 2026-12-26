"""python -B test_ssl_views.py      checks of the pictures, the trainings and the tables (about a minute on a processor)"""
import hashlib
import json
import pathlib

import numpy as np
import torch

import buttons
import by_hand
import encoder
import keys
import rules
from ssl_eval import check_groups

HERE = pathlib.Path(__file__).parent
torch.set_num_threads(1)


def test_ruler_is_the_shared_copy():
    b = (HERE / "ssl_eval.py").read_bytes().replace(b"\r\n", b"\n")
    assert hashlib.sha256(b).hexdigest() == "57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4"


def test_pictures():
    T = buttons.tin(1, dict(pool=(60, 2), test=(60, 4)))
    check_groups(**{k: v["button"] for k, v in T.items()})
    again = buttons.tin(1, dict(pool=(60, 2), test=(60, 4)))
    assert (T["test"]["x"] == again["test"]["x"]).all()
    M = buttons.hue_matrix(180.)
    assert np.allclose(M @ buttons.AMBER, -buttons.AMBER) and np.allclose(M @ np.ones(3), 1)
    # equal dark area: two holes of radius .17, four of radius .17 / sqrt 2
    assert np.isclose(2 * .17**2, 4 * (.17 / 2**.5) ** 2)
    # the family cannot be guessed from brightness, holes not from mean colour: brightness by class within noise
    big = buttons.tin(2, dict(a=(1500, 1)))["a"]
    g = big["x"].mean((1, 2, 3))
    for key in ("four", "blue"):
        a, b = g[big[key] == 1], g[big[key] == 0]
        assert abs(a.mean() - b.mean()) < 4 * np.hypot(a.std() / len(a)**.5, b.std() / len(b)**.5), key


def test_networks_do_not_see_each_other():
    x = torch.rand(2, 9, 3, 16, 16)
    w = encoder.start([1, 2])
    both = encoder.encode(w, x)
    for i in range(2):
        layers = [p[i] for p in w]
        y = (x[i] - .6) * 4
        for a, b in ((0, 1), (2, 3)):
            y = torch.max_pool2d(torch.relu(torch.nn.functional.conv2d(y, layers[a], layers[b], padding=1)), 2)
        assert torch.allclose(both[i], y.flatten(1) @ layers[4].T + layers[5], atol=1e-5)


def test_rule_equals_torch():
    a, b = torch.randn(1, 4, 3), None
    b = torch.nn.Parameter(a[0].clone())
    mine, theirs = encoder.AdamW([a], torch.tensor([3e-3]), 1e-2), torch.optim.AdamW([b], 3e-3, weight_decay=1e-2)
    for _ in range(40):
        g = torch.randn(1, 4, 3); b.grad = g[0].clone(); theirs.step(); mine.step([g])
    assert torch.allclose(a[0], b, atol=1e-6)


def test_changes():
    rng = torch.Generator().manual_seed(0)
    x = torch.rand(2, 400, 3, 1, 1).expand(2, 400, 3, 16, 16).clone()
    y = encoder.change(x, torch.tensor([0., 180.]), rng).mean((3, 4))
    c = lambda v: v - v.mean(2, keepdim=True)
    cos = torch.nn.functional.cosine_similarity(c(y), c(x.mean((3, 4))), dim=2)
    strong = c(x.mean((3, 4))).norm(dim=2) > .2
    assert cos[0][strong[0]].min() > .97 and abs(cos[1][strong[1]].mean()) < .15       # kept at 0, scattered at 180


def test_a_dead_relu_stops_learning():
    h = torch.full((1, 5, 32), -1.)
    w = [p.requires_grad_() for p in encoder.start([0])]
    z = encoder.head(w, h)
    assert (z == z[:, :1]).all() and torch.autograd.grad(z.sum(), w[6])[0].abs().max() == 0
    assert torch.autograd.grad(encoder.head(w, h, .1).sum(), w[6])[0].abs().max() > 0


def test_other_sizes():
    w = encoder.start([0], size=(12, 28))
    assert encoder.encode(w, torch.rand(1, 5, 3, 12, 28)).shape == (1, 5, 32)
    before = [p.clone() for p in w]
    after, loss = encoder.pretrain(torch.rand(1, 200, 3, 12, 28), w, [0], steps=2, views=lambda x, reach, rng: x)
    assert np.isfinite(loss).all() and any((a != b).any() for a, b in zip(after, before))


def test_hand_made_rules():
    ring = np.zeros((1, 3, 16, 16)) + .8
    assert np.isfinite(rules.description(np.repeat(ring, 2, 0) + np.random.default_rng(0).normal(0, .03, (2, 3, 16, 16)))).all()
    r = np.random.default_rng(1).random((3, 8, 24))
    waves = lambda v: np.abs(np.fft.rfft(v, axis=2))
    assert np.allclose(waves(r), waves(np.roll(r, 5, 2)))


def test_merging():
    assert by_hand.ceiling(by_hand.TIN, 0, (0,)) == (80, 4) and by_hand.ceiling(by_hand.TIN, 1, (0, 1, 2)) == (52, 1)
    assert sum(by_hand.TIN.values()) == 100


def test_keys():
    k = keys.drawer(400, np.random.default_rng(0))
    assert len(np.unique(k, axis=0)) == 400
    x, number = keys.photographs(k[:5], 3, np.random.default_rng(0))
    assert x.shape == (15, 12, 28) and (np.bincount(number) == 3).all()


def test_saved_tables():
    if not (HERE / "results.json").exists():
        return
    R, A = json.loads((HERE / "results.json").read_text()), np.load(HERE / "answers.npz")
    for name, rows in R["scores"].items():
        for number, row in zip(R["tins"], rows):
            for task in ("holes", "family"):
                assert np.isclose(np.unpackbits(A[f"{number}|{name}|{task}|linear"]).mean(), row[f"{task} linear"])
                assert np.isclose(A[f"{number}|{name}|{task}|few"].mean() / 20, row[f"{task} few"])


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("test_"):
            f(); print("ok", name[5:].replace("_", " "))
