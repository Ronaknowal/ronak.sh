"""A plain two-layer network that reads a grid with holes and writes the whole grid.
It is told nothing about rows, columns or rules. Practice: past grids, rows and columns reordered, fresh holes."""
import numpy as np
from world import holes

def init(rng, sizes):
    return [[rng.normal(size=(i, o)) * np.sqrt(2 / i) * (.1 if k == len(sizes) - 2 else 1), np.zeros(o)]
            for k, (i, o) in enumerate(zip(sizes, sizes[1:]))]

def forward(net, x):
    acts = [x]
    for k, (w, b) in enumerate(net):
        x = x @ w + b
        if k < len(net) - 1: x = np.maximum(x, 0)
        acts.append(x)
    return acts

def look(y, mask):
    v = (y - 10) / 4 * mask
    return np.concatenate([v.reshape(len(y), 16), mask.reshape(len(y), 16)], 1).astype(np.float32)

def answer(net, y, mask):
    return forward(net, look(y, mask))[-1].reshape(-1, 4, 4) * 4 + 10

def practise(past, seed, steps, rate, width=128, decay=0., batch=128, low=4, high=15, layers=2, watch=None, reorder=True):
    rng = np.random.default_rng([seed, 5])
    net = [[w.astype(np.float32), b.astype(np.float32)] for w, b in init(rng, [32] + [width] * layers + [16])]
    m1 = [[np.zeros_like(p) for p in l] for l in net]; m2 = [[np.zeros_like(p) for p in l] for l in net]
    for t in range(1, steps + 1):
        y = past[rng.integers(len(past), size=batch)]
        if reorder:
            p, q = rng.random((batch, 4)).argsort(1), rng.random((batch, 4)).argsort(1)
            y = np.take_along_axis(np.take_along_axis(y, p[:, :, None], 1), q[:, None, :], 2)
            flip = rng.random(batch) < .5
            y = np.where(flip[:, None, None], y.transpose(0, 2, 1), y)
        mask = holes(rng, batch, rng.integers(low, high + 1, size=batch))
        acts = forward(net, look(y, mask))
        ask = ~mask.reshape(batch, 16)
        g = ((acts[-1] - (y.reshape(batch, 16) - 10) / 4) * ask * 2 / ask.sum()).astype(np.float32)
        lr = rate * min(1, t / 200) * (.5 * (1 + np.cos(np.pi * t / steps)))
        for k in range(len(net) - 1, -1, -1):
            gw, gb = acts[k].T @ g, g.sum(0)
            if k: g = (g @ net[k][0].T) * (acts[k] > 0)
            for j, gr in enumerate((gw, gb)):
                m1[k][j] += .1 * (gr - m1[k][j]); m2[k][j] += .001 * (gr * gr - m2[k][j])
                net[k][j] -= lr * (m1[k][j] / (1 - .9 ** t) / (np.sqrt(m2[k][j] / (1 - .999 ** t)) + 1e-8) + decay * net[k][j] * (j == 0))
        if watch and t % watch[0] == 0: watch[1](t, net)
    return net
