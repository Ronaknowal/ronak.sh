"""Tests: python test_fast_weights.py (about a minute; the last two need PyTorch)."""
import numpy as np
from club import (add, bleed_matrix, correct, free_error, law_adding, law_correcting, law_least_squares, least_squares,
                  missing, notebook, nearest, read, rule_evenings)
from how_many import wrong_sign
from rule_evening import whitener


def test_a_write_and_a_read():
    voices, wishes = np.array([[[1, 0], [0.6, 0.8]]]), np.array([[[2.0, 0, 1], [0, 3, 1]]])
    assert np.allclose(add(voices, wishes)[0], [[2, 0], [1.8, 2.4], [1.6, 0.8]])
    assert np.allclose(correct(voices, wishes)[0], [[1.28, -0.96], [1.8, 2.4], [1.24, 0.32]])
    assert np.allclose(least_squares(voices, wishes, 1e-12)[0], [[2, -1.5], [0, 3.75], [1, 0.5]])


def test_laws_against_drawn_evenings():
    x, v, rule = rule_evenings(np.random.default_rng(1), 6000, 16)
    left = lambda desk: ((desk - rule) ** 2).sum((1, 2)).mean() / 4      # exact average over new voices
    assert abs(left(8 / 23 * add(x, v)) - law_adding(16, 8)) < 0.01
    assert abs(left(correct(x, v)) - law_correcting(16, 8)) < 0.01
    assert abs(left(least_squares(x[:, :4], v[:, :4])) - law_least_squares(4, 8)) < 0.02
    assert left(least_squares(x[:, :9], v[:, :9])) < 1e-3


def test_errors_by_age_for_weak_and_full_strength():
    rng = np.random.default_rng(2)
    x = rng.normal(size=(4000, 12, 6))
    x /= np.linalg.norm(x, axis=-1, keepdims=True)
    v = rng.normal(size=(4000, 12, 4))
    for b in (0.3, 1.0):
        drawn = ((read(correct(x, v, b), x) - v) ** 2).mean((0, 2))[::-1]
        assert np.abs(drawn - free_error(12, 6, b)).max() < 0.06


def test_weak_correcting_is_adding():
    x, v, _ = rule_evenings(np.random.default_rng(3), 50, 10)
    assert np.allclose(correct(x, v, 1e-6) / 1e-6, add(x, v), atol=1e-3)


def test_a_blunt_notebook_is_adding_and_a_sharp_one_is_the_best_line():
    x, v, _ = rule_evenings(np.random.default_rng(4), 50, 14)
    x, v, q = x[:, :10], v[:, :10], x[:, 10:]
    assert np.allclose(notebook(x, v, q, 1e-5) * 10 / 1e-5, read(add(x, v), q), atol=1e-3)
    assert np.allclose(notebook(x, v, q, 1e6), nearest(x, v, q), atol=1e-6)


def test_wrong_sign_by_counting():
    # 3 singers, 4 microphones: 8 fair steps, wrong below -4, a coin at -4
    from itertools import product
    sums = [sum(s) for s in product((-1, 1), repeat=8)]
    assert abs(wrong_sign(3, 4) - np.mean([1 if t < -4 else 0.5 if t == -4 else 0 for t in sums])) < 1e-12


def test_whitening_makes_voices_round():
    x, _, _ = rule_evenings(np.random.default_rng(5), 1, 200, bleed=0.6)
    z = x[0] @ whitener(x[0]).T
    assert np.allclose(z.T @ z / 200, np.eye(8), atol=1e-9)


def test_training_arms_equal_the_plain_functions():
    import torch
    import train_writer as w
    x, v = w.evenings(torch.Generator().manual_seed(6), 20, 16, 0.6)
    B = np.linalg.inv(bleed_matrix(0.6, 8))
    X, V, Q = x[:, :16].numpy() @ B.T, v[:, :16].numpy(), x[:, 16:].numpy() @ B.T
    one = lambda **k: {"B": torch.tensor(B)[None], **{n: torch.tensor([float(z)]) for n, z in k.items()}}
    call = lambda f, s: f(s, x[None, :, :16], v[None, :, :16], x[None, :, 16:])[0].numpy()
    assert np.allclose(call(w.adding, one(dial=7)), 8 / 23 * read(add(X, V), Q))
    assert np.allclose(call(w.correcting, one(dial=0.7)), read(correct(X, V, 0.7), Q))
    assert np.allclose(call(w.notebook, one(dial=np.log(3), volume=1.2)), 1.2 * notebook(X, V, Q, 3))


def test_new_singers_do_not_reach_the_desk():
    import torch
    import train_writer as w
    x, v = w.evenings(torch.Generator().manual_seed(7), 5, 16, 0.6)
    slow = {"B": torch.eye(8)[None], "dial": torch.ones(1), "volume": torch.ones(1)}
    for way, _ in w.ways.values():
        a = way(slow, x[None, :, :16], v[None, :, :16], x[None, :, 16:])
        b = way(slow, x[None, :, :16], v[None, :, :16], x[None, :, 16:17])
        assert torch.allclose(a[..., :1, :], b)


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed:", name[5:].replace("_", " "))
