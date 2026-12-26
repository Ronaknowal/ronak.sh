"""Descriptions that need no practising: whitening, and "scale the unwanted spread down" with its dials."""
import numpy as np


def directions(x):
    """Spread of the pile along its own directions, strongest first."""
    w, v = np.linalg.eigh(np.cov(x.T))
    return w[::-1], v[:, ::-1]


def whiten(x, lo=0, hi=10, power=1.):
    """Directions lo..hi-1 of the pile, each divided by its spread to the given power.
    power 0 keeps the spreads (unscaled), power 1 makes them equal (whitening)."""
    w, v = directions(x)
    return v[:, lo:hi] / w[lo:hi] ** (power / 2)


def within(x, y):
    """Spread inside the classes y (pooled covariance around the class averages)."""
    u, inv = np.unique(y, return_inverse=True)
    n = np.bincount(inv)
    m = np.stack([np.bincount(inv, x[:, j]) for j in range(x.shape[1])], 1) / n[:, None]
    e = x - m[inv]
    return e.T @ e / max(len(x) - len(u), 1)


def between(x, y):
    """Spread between the averages of the classes y."""
    u, inv = np.unique(y, return_inverse=True)
    n = np.bincount(inv)
    m = np.stack([np.bincount(inv, x[:, j]) for j in range(x.shape[1])], 1) / n[:, None]
    c = m[inv] - x.mean(0)
    return c.T @ c / len(x)


def scale_down(start, unwanted, dial=.1, keep=10, power=1.):
    """The formula. start: the whitening map (20 x 10). unwanted: a 20 x 20 spread we do not want to matter.

    Inside the whitened space, find the directions of the unwanted spread (e = its size along each),
    keep the `keep` directions that hold least of it, and divide each by (e + dial) ** (power / 2).
    dial large: plain whitening.  dial 0, power 1: unwanted spread made equal to 1 in every kept direction.
    power above 1 or keep below 10: unwanted spread pushed further down than "equal".
    """
    e, u = np.linalg.eigh(start.T @ unwanted @ start)      # ascending: least unwanted first
    e = np.maximum(e, 0)
    return start @ u[:, :keep] / np.maximum(e[:keep] + dial, 1e-6) ** (power / 2)   # floor: no division by 0


def kmeans(r, z, k, rounds=25, starts=1):
    """Plain k-means from random pieces; the best of `starts` runs by total squared distance."""
    best = None
    for _ in range(starts):
        c = z[r.choice(len(z), k, replace=False)].copy()
        for _ in range(rounds):
            d = (z ** 2).sum(1)[:, None] - 2 * z @ c.T + (c ** 2).sum(1)
            y = d.argmin(1)
            n = np.bincount(y, minlength=k)
            s = np.stack([np.bincount(y, z[:, j], minlength=k) for j in range(z.shape[1])], 1)
            c = np.where(n[:, None] > 0, s / np.maximum(n, 1)[:, None], c)
        cost = d.min(1).sum()
        if best is None or cost < best[0]:
            best = (cost, y)
    return best[1]
