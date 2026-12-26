"""Plain network: each piece has its own learned list of d numbers; two lists go in, minutes come out.
Trained on all seen combinations of the past productions AND of the new ones together. No practice with holes."""
import numpy as np
from reader import forward

def fit(grids, masks, seed, steps, rate, d=4, width=64, prods=64, decay_parts=0., first=0, watch=None):
    """first: index of the first new production; half of every batch is drawn from the new ones"""
    rng = np.random.default_rng([seed, 7]); n = len(grids)
    parts = (.3 * rng.normal(size=(n, 2, 4, d))).astype(np.float32); p1, p2 = np.zeros_like(parts), np.zeros_like(parts); seen_t = np.zeros(n)
    sizes = [2 * d, width, width, 1]
    net = [[(rng.normal(size=(i, o)) * np.sqrt(2 / i) * (.1 if o == 1 else 1)).astype(np.float32), np.zeros(o, np.float32)] for i, o in zip(sizes, sizes[1:])]
    m1 = [[np.zeros_like(p) for p in l] for l in net]; m2 = [[np.zeros_like(p) for p in l] for l in net]
    for t in range(1, steps + 1):
        idx = np.concatenate([rng.integers(0, first, prods // 2), rng.integers(first, n, prods - prods // 2)]) if first else rng.integers(0, n, prods)
        idx = np.unique(idx); e = parts[idx]; b = len(idx)
        x = np.concatenate([np.repeat(e[:, 0], 4, 1), np.tile(e[:, 1], (1, 4, 1))], -1).reshape(b * 16, 2 * d)
        acts = forward(net, x); m = masks[idx].reshape(-1, 1)
        g = ((acts[-1] - (grids[idx].reshape(-1, 1) - 10) / 4) * m * 2 / m.sum()).astype(np.float32)
        lr = rate * min(1, t / 200) * .5 * (1 + np.cos(np.pi * t / steps))
        grads = []
        for k in range(2, -1, -1):
            grads.append((acts[k].T @ g, g.sum(0))); g = g @ net[k][0].T
            if k: g = g * (acts[k] > 0)
        for l, a, c, gr in zip(net, m1, m2, grads[::-1]):
            for j in (0, 1):
                a[j] += .1 * (gr[j] - a[j]); c[j] += .001 * (gr[j] ** 2 - c[j])
                l[j] -= lr * a[j] / (1 - .9 ** t) / (np.sqrt(c[j] / (1 - .999 ** t)) + 1e-8)
        g = g.reshape(b, 4, 4, 2 * d)
        ge = np.stack([g[..., :d].sum(2), g[..., d:].sum(1)], 1) * b + decay_parts * e
        seen_t[idx] += 1; s = seen_t[idx][:, None, None, None]
        p1[idx] += .1 * (ge - p1[idx]); p2[idx] += .01 * (ge ** 2 - p2[idx])
        parts[idx] -= 5 * lr * p1[idx] / (1 - .9 ** s) / (np.sqrt(p2[idx] / (1 - .99 ** s)) + 1e-8)
        if watch and t % watch[0] == 0: watch[1](t, net, parts)
    return net, parts

def answer(net, parts):
    n, _, _, d = parts.shape
    x = np.concatenate([np.repeat(parts[:, 0], 4, 1), np.tile(parts[:, 1], (1, 4, 1))], -1).reshape(n * 16, 2 * d)
    return forward(net, x)[-1].reshape(n, 4, 4) * 4 + 10
