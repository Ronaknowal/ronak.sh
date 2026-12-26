"""The practised reader: a small network that gets a grid with holes and answers every square in one pass.

It is told which squares share a piece: each layer adds, for every square, its own numbers, the average of its
row, the average of its column and the average of the grid, each through weights of their own. So reordering
the pieces reorders the answers and changes nothing else. It is not told how clearing and building join.

Practice: take a past festival, hide some squares, score the answers for the hidden ones, take a step.
For a new festival no weight changes. Slopes are written by hand and tested in test_compose_meta.py.
"""
import numpy as np
from festival import holes


def look(grids, masks):
    """Two numbers per square: the timed minutes (scaled, 0 where unseen) and whether it was seen."""
    return np.stack([(grids - 10) / 4 * masks, masks.astype(float)], -1).astype(np.float32)


def init(rng, width, layers, dtype=np.float32):
    sizes = [2] + [width] * layers + [1]
    return [[(rng.normal(size=(4, i, o)) * np.sqrt(1 / i) * (0.1 if o == 1 else 0.7)).astype(dtype), np.zeros(o, dtype)]
            for i, o in zip(sizes, sizes[1:])]


def forward(net, x):
    keep = []
    for k, (w, b) in enumerate(net):
        n, _, _, i = x.shape
        row, col = x.mean(2), x.mean(1)
        everything = row.mean(1)
        z = (x.reshape(-1, i) @ w[0]).reshape(n, 4, 4, -1)
        z += (row.reshape(-1, i) @ w[1]).reshape(n, 4, 1, -1)
        z += (col.reshape(-1, i) @ w[2]).reshape(n, 1, 4, -1)
        z += (everything @ w[3] + b)[:, None, None]
        keep.append((x, row, col, everything, z))
        x = np.maximum(z, 0) if k < len(net) - 1 else z
    return x[..., 0], keep


def slopes(net, keep, g):
    """Slopes of the loss in every weight, given its slopes g in the outputs."""
    out = [None] * len(net)
    g = g[..., None]
    for k in range(len(net) - 1, -1, -1):
        x, row, col, everything, z = keep[k]
        w = net[k][0]
        n, i, o = len(x), w.shape[1], w.shape[2]
        if k < len(net) - 1:
            g = g * (z > 0)
        g_row, g_col = g.sum(2), g.sum(1)
        g_all = g_row.sum(1)
        out[k] = [np.stack([x.reshape(-1, i).T @ g.reshape(-1, o), row.reshape(-1, i).T @ g_row.reshape(-1, o),
                            col.reshape(-1, i).T @ g_col.reshape(-1, o), everything.T @ g_all]), g_all.sum(0)]
        if k:
            back = (g.reshape(-1, o) @ w[0].T).reshape(x.shape)
            back += (g_row.reshape(-1, o) @ w[1].T).reshape(n, 4, 1, i) / 4
            back += (g_col.reshape(-1, o) @ w[2].T).reshape(n, 1, 4, i) / 4
            back += (g_all @ w[3].T)[:, None, None] / 16
            g = back
    return out


def answer(net, grids, masks):
    return forward(net, look(grids, masks))[0].astype(float) * 4 + 10


def practise(past, seed, steps, rate=0.02, width=32, layers=3, batch=64, low=4, high=15):
    """Adam with a warm-up of 200 steps and a cosine decay. Each step: `batch` past grids, rows and columns
    exchanged half of the time, between `low` and `high` squares left visible, loss on the hidden ones."""
    rng = np.random.default_rng([seed, 6])
    net = init(rng, width, layers)
    past = past.astype(np.float32)
    m1 = [[np.zeros_like(p) for p in layer] for layer in net]
    m2 = [[np.zeros_like(p) for p in layer] for layer in net]
    for t in range(1, steps + 1):
        y = past[rng.integers(len(past), size=batch)]
        flip = rng.random(batch) < 0.5
        y = np.where(flip[:, None, None], y.transpose(0, 2, 1), y)
        mask = holes(rng, batch, rng.integers(low, high + 1, size=batch))
        ask = ~mask
        out, keep = forward(net, look(y, mask))
        g = (out - (y - 10) / 4) * ask * np.float32(2 / ask.sum())
        lr = float(rate * min(1, t / 200) * 0.5 * (1 + np.cos(np.pi * t / steps)))
        u1, u2 = 1 - 0.9 ** t, 1 - 0.999 ** t
        for layer, a, b, grad in zip(net, m1, m2, slopes(net, keep, g)):
            for j in (0, 1):
                a[j] += 0.1 * (grad[j] - a[j])
                b[j] += 0.001 * (grad[j] ** 2 - b[j])
                layer[j] -= lr / u1 * a[j] / (np.sqrt(b[j] / u2) + 1e-8)
    return net


def count_weights(net):
    return sum(p.size for layer in net for p in layer)


def save(path, net):
    np.savez(path, **{f"{k}{j}": p for k, layer in enumerate(net) for j, p in enumerate(layer)})


def load(path):
    f = np.load(path)
    return [[f[f"{k}0"], f[f"{k}1"]] for k in range(len(f.files) // 2)]


def slope_check():
    """Largest gap between the hand-written slopes and slopes by small differences, and the largest slope."""
    rng = np.random.default_rng(0)
    net = init(rng, 5, 2, np.float64)
    x, t = rng.normal(size=(3, 4, 4, 2)), rng.normal(size=(3, 4, 4))
    loss = lambda: 0.5 * ((forward(net, x)[0] - t) ** 2).sum()
    out, keep = forward(net, x)
    worst = big = 0
    for layer, grads in zip(net, slopes(net, keep, out - t)):
        for p, g in zip(layer, grads):
            for i in rng.choice(p.size, min(12, p.size), replace=False):
                old = p.flat[i]
                p.flat[i] = old + 1e-6
                up = loss()
                p.flat[i] = old - 1e-6
                down = loss()
                p.flat[i] = old
                worst, big = max(worst, abs((up - down) / 2e-6 - g.flat[i])), max(big, abs(g.flat[i]))
    return worst, big
