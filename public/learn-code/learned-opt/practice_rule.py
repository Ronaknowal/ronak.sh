"""Practice 6: learn the two numbers of the rule on two strings, ten turns, no noise."""
import numpy as np

SHARP, START = np.array([1.0, .3]), np.array([1.0, 2.0])


def unroll(p, q, turns=10):
    """Score after `turns` and its slopes in p and q, carried along with the errors."""
    e, before, de, dbefore = START.copy(), np.zeros(2), np.zeros((2, 2)), np.zeros((2, 2))
    for _ in range(turns):
        slope, dslope = SHARP * e, SHARP * de       # rows of de: slope of the errors in p, in q
        de = de - p * dslope - q * dbefore - np.array([slope, before])
        e = e - p * slope - q * before
        before, dbefore = slope, dslope
    return (SHARP * e * e).sum() / 2, (SHARP * e * de).sum(1)


p, q = .2, 0.0
score, slope = unroll(p, q)
small = [(unroll(p + d, q)[0] - unroll(p - d, q)[0]) / 2e-6 for d in (1e-6,)] + [(unroll(p, q + d)[0] - unroll(p, q - d)[0]) / 2e-6 for d in (1e-6,)]
print("slopes", slope.round(5), "small changes", np.round(small, 5))
best = {}
for name, start, free in (("p alone", (.2, 0.), (1, 0)), ("p and q", (.2, 0.), (1, 1)), ("p first, then q too", None, (1, 1))):
    x = np.array(start or best["p alone"], float)
    for _ in range(20000):                          # outer loop on the log of the score; at most .001 for each number
        s, g = unroll(*x); x = x - np.clip(1e-4 * g / s, -1e-3, 1e-3) * free
    best[name] = x; print(f"{name}: p {x[0]:.2f}, q {x[1]:.2f}, score {unroll(*x)[0]:.1e}; on 40 turns {unroll(*x, turns=40)[0]:.1e}")
