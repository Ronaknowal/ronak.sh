"""Festival evenings: a 4 x 4 grid of changeover minutes. Pilot code, NumPy only.
rows = pieces before the interval (clear away), columns = pieces after it (build up)
kind 0 = one crew: a + b, parts U(1, 9);  kind 1 = two small crews at once: max(a, b), parts U(2, 14)
Both kinds have the same average, 10 minutes."""
import numpy as np, itertools
SIGMA = .3
LOW, HIGH = np.array([1., 2.]), np.array([9., 14.])

def join(kind, a, b):
    s, m = a[:, :, None] + b[:, None, :], np.maximum(a[:, :, None], b[:, None, :])
    k = np.asarray(kind)[:, None, None]
    return np.where(k == 0, s, np.where(k == 1, m, 0))

def draw(rng, n, share_two=.5):
    kind = (rng.random(n) < share_two).astype(int)
    lo, hi = LOW[kind][:, None], HIGH[kind][:, None]
    a, b = lo + (hi - lo) * rng.random((n, 4)), lo + (hi - lo) * rng.random((n, 4))
    truth = join(kind, a, b)
    return kind, truth, truth + SIGMA * rng.normal(size=truth.shape)

def holes(rng, n, seen):
    """mask with exactly `seen` cells known"""
    order = rng.random((n, 16)).argsort(1).argsort(1)
    return (order < np.broadcast_to(seen, (n,))[:, None]).reshape(n, 4, 4)

def reachable(mask):
    """cell (i, j) of a sum grid is fixed iff row i and column j hang together through seen cells"""
    m = mask.astype(int)
    r = m.copy()
    for _ in range(4):
        r = ((r @ m.transpose(0, 2, 1) @ r + r) > 0).astype(int)
    return r > 0

def typical_miss(pred, truth, asked):
    return np.sqrt(((pred - truth) ** 2)[asked].mean())
