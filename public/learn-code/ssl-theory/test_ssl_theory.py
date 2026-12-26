"""python -B test_ssl_theory.py   (NumPy only, about a minute)"""
import math

import archipelago as a
import bell_test as b
import numpy as np
import two_rates as t


def test_promise_holds_in_random_worlds():
    """3,000 random worlds with 3 to 12 places that are not equally common, every k, random questions."""
    rng, tight = np.random.default_rng(0), 0.0
    for _ in range(3000):
        n = int(rng.integers(3, 13))
        W = rng.random((n, n)) ** rng.integers(1, 12)
        W = (W + W.T) / (2 * W.sum())
        size = W.sum(1)
        root = np.sqrt(size)
        rates, phi = np.linalg.eigh(W / np.outer(root, root))
        rates, phi = rates[::-1], phi[:, ::-1]
        y = np.where(rng.random(n) < .5, 1.0, -1.0)
        disagree = (W * (y[:, None] != y[None])).sum()
        for k in range(1, n):
            fit = phi[:, :k] @ (phi[:, :k].T @ (root * y)) / root
            left, wrong = (size * (y - fit) ** 2).sum(), size[np.sign(fit) != y].sum()
            limit = 2 * disagree / (1 - rates[k])
            assert left <= limit + 1e-9 and wrong <= left + 1e-9
            tight = max(tight, left / limit if limit > 1e-9 else 0)
    print("   closest case reaches %.3f of the promise" % tight)


def test_spectral_loss_ends_at_the_slow_questions():
    T = a.pair_table()
    rates, phi = a.slow_questions(T)
    F = a.descend(T, seed=5)
    assert abs(F @ F.T - (phi[:, :3] * rates[:3]) @ phi[:, :3].T).max() < 1e-9
    turn = np.linalg.qr(np.random.default_rng(0).standard_normal((3, 3)))[0]
    assert abs(a.spectral_loss(F @ turn, T) - a.spectral_loss(F, T)) < 1e-12          # a turn is not noticed
    assert a.spectral_loss(F * [2, 1, 1], T) > a.spectral_loss(F, T) + .1               # stretching is
    y = a.QUESTIONS["far side of C?"]
    assert abs(a.left_over(F, y)[0] - a.left_over(F * [2, 1, 1], y)[0]) < 1e-12          # but the reader does not mind


def test_sizes_of_the_loss():
    """Descent on the loss with all twelve features ends at the sizes of loss_features, and one label on each island then names every place."""
    T = a.pair_table()
    F, G = a.descend(T, 12, steps=20000), a.loss_features(T, 12)
    assert abs(F @ F.T - G @ G.T).max() < 1e-6
    assert a.one_label_each(F) == a.one_label_each(G) == 12
    assert abs(a.one_label_each(a.slow_questions(T)[1]) - 6) < 1e-9


def test_renaming_keeps_the_information():
    T, rng = a.pair_table(), np.random.default_rng(0)
    for _ in range(20):
        assert abs(a.shared_bits(T, rng.permutation(12)) - a.bits(T)) < 1e-12
    assert a.shared_bits(T, a.ISLAND) < a.bits(T)


def test_exchange_of_days_is_not_noticed():
    rng, own = np.random.default_rng(0), np.eye(12)
    values = [a.circle_loss(rng.permutation(12), own) for _ in range(50)]
    assert max(values) - min(values) < 1e-12


def test_pairs_are_what_the_page_says():
    """Draw days one by one and compare with the table."""
    rng, n = np.random.default_rng(0), 2_000_000
    walk = lambda base: np.where((u := rng.random(n)) < .2, base // 4 * 4 + (base + 1) % 4, np.where(
        u < .4, base // 4 * 4 + (base - 1) % 4, np.where((base % 4 == 0) & (u < .42), (base + 4) % 12, np.where((base % 4 == 0) & (u < .44), (base + 8) % 12, base))))
    base = rng.integers(12, size=n)
    count = np.zeros((12, 12))
    np.add.at(count, (walk(base), walk(base)), 12 / n)
    assert abs(count - a.pair_table()).max() < .008


def test_bell_test():
    rng = np.random.default_rng(0)
    z, sides = rng.standard_normal((128, 16)), b.random_sides(rng, 16)
    assert abs(b.bell_test(z, sides) - b.bell_test_fast(z, sides)) < 1e-6
    assert abs(b.bell_test(np.r_[np.ones((500, 1)), -np.ones((500, 1))], np.ones((1, 1))) - b.value(np.cos)) < .002
    z = b.islands(rng, 200_000, 2)
    assert abs(np.cov(z.T) - np.eye(2)).max() < .02                                     # equal spread, uncorrelated


def test_fold():
    """By simulation: the fold is a round bell cloud, and its agreement is the one from the grid."""
    rng, n = np.random.default_rng(0), 1_000_000
    s = rng.standard_normal((n, 2))
    r = np.array([.9, .2])
    p = r * s + np.sqrt(1 - r ** 2) * rng.standard_normal((n, 2))
    fold = lambda q: np.c_[t.distance(q[:, 0]), t.side(q[:, 0]) * np.abs(q[:, 1])]
    z, w = fold(s), fold(p)
    assert abs((z * w).mean(0).sum() - t.fold(.9, .2)) < .006
    assert abs(np.cov(z.T) - np.eye(2)).max() < .01 and abs((z ** 4).mean(0) - 3).max() < .05
    assert b.bell_test_fast(z[:100_000], b.random_sides(rng, 2, 60)) < 1e-4
    X = np.c_[np.ones(n), z]
    height = s[:, 1] - X @ np.linalg.lstsq(X, s[:, 1], rcond=None)[0]
    assert height.var() > .999 * s[:, 1].var()                                          # no straight line finds height
    assert abs(t.correlation(t.side, .9) - t.side_exact(.9)) < 2e-3
    assert t.crossing(.7) is None and abs(t.fold(.9, t.crossing(.9)) - .9 - t.crossing(.9)) < 1e-4


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            print(name, flush=True)
            test()
    print("all passed")
