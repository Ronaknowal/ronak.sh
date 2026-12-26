"""Rules without a trained network. y: [n,4,4] minutes, mask: seen cells."""
import numpy as np
from world import SIGMA, LOW, HIGH

def nearest(y, mask, mean):
    """memory: average of the seen cells that share a part (same row or column); none: average of all seen"""
    n = len(y); v = y * mask; out = np.empty_like(y)
    rs, rc = v.sum(2), mask.sum(2); cs, cc = v.sum(1), mask.sum(1)
    tot = rs[:, :, None] + cs[:, None, :]; cnt = rc[:, :, None] + cc[:, None, :]
    alls = (v.sum((1, 2)) / mask.sum((1, 2)))[:, None, None]
    return np.where(cnt > 0, tot / np.maximum(cnt, 1), alls)

def counted(past):
    """mean and the four kinds of covariance, counted from complete past grids"""
    mu = past.mean(); d = past - mu
    same = (d ** 2).mean()
    row = ((d.sum(2) ** 2).mean() - 4 * same) / 12
    col = ((d.sum(1) ** 2).mean() - 4 * same) / 12
    rest = ((d.sum((1, 2)) ** 2).mean() - 16 * same - 48 * row - 48 * col) / 144
    i = np.arange(16); r, c = i // 4, i % 4
    sr, sc = r[:, None] == r, c[:, None] == c
    return mu, np.where(sr & sc, same, np.where(sr, row, np.where(sc, col, rest)))

def condition(y, mask, mu, cov):
    n = len(y); out = np.empty((n, 16)); v = y.reshape(n, 16); m = mask.reshape(n, 16)
    for t in range(n):
        s = m[t]
        out[t] = mu + cov[:, s] @ np.linalg.solve(cov[np.ix_(s, s)] + 1e-9 * np.eye(s.sum()), v[t, s] - mu)
    return out.reshape(n, 4, 4)

def sum_bell(var_part, mu=10.):
    i = np.arange(16); r, c = i // 4, i % 4
    return mu, var_part * ((r[:, None] == r).astype(float) + (c[:, None] == c)) + SIGMA ** 2 * np.eye(16)

def told_both(y, mask, rng, sweeps=120, burn=40, points=97):
    """told: both rules, the range of the parts, the noise. Draws parts from their belief (Gibbs), averages the grids.
    Rule weighed by its best fit found. Returns sum grid, two-crew grid, mix, weight of two-crew"""
    n = len(y); grids, fit = [], []
    for kind in (0, 1):
        axis = np.linspace(LOW[kind], HIGH[kind], points)
        op = np.add if kind == 0 else np.maximum
        a = rng.uniform(LOW[kind], HIGH[kind], (n, 4)); b = rng.uniform(LOW[kind], HIGH[kind], (n, 4))
        total = np.zeros_like(y); best = np.full(n, np.inf)
        def redraw(other, yy, mm, heat):
            g = op(axis[None, None, :], other[:, :, None])            # n, 4 partners, points
            e = (yy[:, :, :, None] - g[:, None]) ** 2 * mm[:, :, :, None]
            lp = -e.sum(2) / (2 * (SIGMA * heat) ** 2)
            lp += rng.gumbel(size=lp.shape)
            step = axis[1] - axis[0]
            return axis[lp.argmax(2)] + step * (rng.random(lp.shape[:2]) - .5)
        for s in range(sweeps):
            heat = max(1., 12 * (1 - s / (burn * .7)))
            a = redraw(b, y, mask, heat)
            b = redraw(a, y.transpose(0, 2, 1), mask.transpose(0, 2, 1), heat)
            g = op(a[:, :, None], b[:, None, :])
            if s >= burn:
                total += g; best = np.minimum(best, (((g - y) ** 2) * mask).sum((1, 2)))
        grids.append(total / (sweeps - burn)); fit.append(best)
    w = 1 / (1 + np.exp(np.clip((fit[1] - fit[0]) / (2 * SIGMA ** 2), -50, 50)))
    return grids[0], grids[1], grids[0] + w[:, None, None] * (grids[1] - grids[0]), w
