"""Coding practice: a straight writer of the first table gives the same numbers as handed-in products.

Day s: 2 numbers. Customer x: 5 numbers. One hidden layer of 7 bent units, one answer."""
import numpy as np

g = np.random.default_rng(8)
base, change, shift = g.normal(size=(5, 7)), g.normal(size=(2, 5, 7)), g.normal(size=(2, 7))   # the writer's weights
bias, out = g.normal(size=7), g.normal(size=7)                                               # shared by all days


def written(s, x):
    table = base + np.einsum("k,kab->ab", s, change)          # one finished table for this day
    return np.maximum(0, x @ table + s @ shift + bias) @ out


def handed_in(s, x):
    n = len(x)
    day = np.repeat(s[None], n, 0)
    inputs = np.concatenate([x, day, day[:, :1] * x, day[:, 1:] * x], 1)      # 5 + 2 + 5 + 5 numbers
    table = np.concatenate([base, shift, change[0], change[1]], 0)            # the same weights, stacked
    return np.maximum(0, inputs @ table + bias) @ out


worst = 0
for _ in range(100):
    s, x = g.normal(size=2), g.normal(size=(50, 5))
    worst = max(worst, abs(written(s, x) - handed_in(s, x)).max())
print("largest difference over 100 days below 1e-12:", bool(worst < 1e-12))
print("weights before the hidden layer:", base.size + change.size + shift.size + bias.size)
