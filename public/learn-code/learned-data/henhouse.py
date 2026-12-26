"""The henhouse perch: eight feelers, one straight-line rule, exact scores.

A flock is a learning task. Arrays hold many flocks at once: (flocks, hens, 9),
where column 9 is always 1. Weights are in kilos, scores in grams.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

FEELERS = 8
BASKET = 0.5      # the basket that was left on, kg
NOISE = 0.12      # spread of a careful weighing, kg
RIDGE = 0.003     # tiny fixed pull towards 0, not on the constant
GAIN = 1 - 0.45 * ((np.arange(FEELERS) - 3.5) / 3.5) ** 2   # less near the posts
PULL = np.diag([1.0] * FEELERS + [1e-6])


def hens(rng, shape):
    """Readings and true weights of hens that settle somewhere on the perch."""
    weight = rng.normal(2.2, 0.4, shape)
    place = rng.normal(3.5, 1.1, shape)
    apart = rng.uniform(1.2, 2.2, shape)
    share = rng.uniform(0.3, 0.7, shape)
    j = np.arange(FEELERS)
    foot = lambda c: np.exp(-0.5 * ((j - c[..., None]) / 0.6) ** 2)
    load = share[..., None] * foot(place - apart / 2) + (1 - share)[..., None] * foot(place + apart / 2)
    x = weight[..., None] * GAIN * load + rng.normal(0, 0.06, shape + (FEELERS,))
    return np.concatenate([x, np.ones(shape + (1,))], -1), weight


_x, _m = hens(np.random.default_rng(12345), (400000,))
XX, XM = _x.T @ _x / len(_x), _x.T @ _m / len(_x)
BEST = np.linalg.solve(XX, XM)                       # best straight-line rule
FLOOR = float((_m ** 2).mean() - XM @ BEST)
AVERAGE = float(1000 * _m.std())                     # always say the average
del _x, _m


def miss(rule):
    """Typical miss on new hens in grams: root of the exact mean squared miss."""
    d = rule - BEST
    return 1000 * np.sqrt(FLOOR + ((d @ XX) * d).sum(-1))


def says(rule, x, y):
    """Mean squared miss on the given hens, in kg squared."""
    return (((x @ rule[..., None])[..., 0] - y) ** 2).mean(-1)


def fit(x, y, w=None, ridge=RIDGE):
    """Weighted least squares. Weights count relative to each other."""
    w = np.ones(y.shape) if w is None else w
    total = w.sum(-1)
    a = (x * w[..., None]).swapaxes(-1, -2) @ x + (ridge * total)[..., None, None] * PULL
    b = (x * (w * y)[..., None]).sum(-2)
    return np.linalg.solve(a, b[..., None])[..., 0]


def together(x, y, w, cx, cy, v):
    """Fit on slips (weights brought to mean 1) and checked hens, each counted v times."""
    w = w / w.mean(-1, keepdims=True)
    return fit(np.concatenate([x, cx], 1), np.concatenate([y, cy], 1),
               np.concatenate([w, np.full(cy.shape, float(v))], 1))


def slips(rng, flocks, n, wrong, checked, kind="two causes"):
    """Slips with unmarked faults, and checked hens. Returns also which are wrong."""
    x, m = hens(rng, (flocks, n))
    y = m + rng.normal(0, NOISE, m.shape)
    u = rng.random(m.shape)
    other = hens(rng, (flocks, n))[1] + rng.normal(0, NOISE, m.shape)
    left_on = u < (wrong if kind == "basket only" else wrong / 2)
    y = np.where(left_on, y + BASKET, np.where(u < wrong, other, y))
    cx, cm = hens(rng, (flocks, checked))
    return x, y, u < wrong, cx, cm + rng.normal(0, NOISE, cm.shape)


def gap(a, b):
    """Mean of a minus b over the same flocks, and half its 95% interval."""
    d = np.asarray(a) - np.asarray(b)
    return float(d.mean()), float(1.96 * d.std(ddof=1) / len(d) ** 0.5)
