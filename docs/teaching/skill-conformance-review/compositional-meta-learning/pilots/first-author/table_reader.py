"""Reader that knows which cells share a part: every cell looks at itself, at its row, its column and the whole grid
(averages), then a small shared network. Not told any joining rule. Hand-written slopes, checked in check()."""
import numpy as np
from world import holes

def look(y, mask):
    return np.stack([(y - 10) / 4 * mask, mask.astype(float)], -1).astype(np.float32)

def gather(h):
    r, c = h.mean(2, keepdims=True), h.mean(1, keepdims=True)
    full = np.broadcast_to
    return np.concatenate([h, full(r, h.shape), full(c, h.shape), full(r.mean(1, keepdims=True), h.shape)], -1)

def scatter(g, w):
    a, r, c, s = g[..., :w], g[..., w:2*w], g[..., 2*w:3*w], g[..., 3*w:]
    return a + r.mean(2, keepdims=True) + c.mean(1, keepdims=True) + s.mean((1, 2), keepdims=True)

def init(rng, width, layers, dtype=np.float32):
    sizes = [2] + [width] * layers + [1]
    return [[(rng.normal(size=(4 * i, o)) * np.sqrt(2 / (2 * i)) * (.1 if o == 1 else .7)).astype(dtype), np.zeros(o, dtype)]
            for i, o in zip(sizes, sizes[1:])]

def forward(net, x):
    keep = []
    for k, (w, b) in enumerate(net):
        g = gather(x); z = g @ w + b
        keep.append((x, g, z)); x = np.maximum(z, 0) if k < len(net) - 1 else z
    return x[..., 0], keep

def slopes(net, keep, g):
    out = [None] * len(net); g = g[..., None]
    for k in range(len(net) - 1, -1, -1):
        x, gg, z = keep[k]
        if k < len(net) - 1: g = g * (z > 0)
        out[k] = [gg.reshape(-1, gg.shape[-1]).T @ g.reshape(-1, g.shape[-1]), g.sum((0, 1, 2))]
        if k: g = scatter(g @ net[k][0].T, x.shape[-1])
    return out

def answer(net, y, mask): return forward(net, look(y, mask))[0] * 4 + 10

def practise(past, seed, steps, rate, width=48, layers=3, batch=64, decay=0., low=4, high=15, watch=None):
    rng = np.random.default_rng([seed, 6]); net = init(rng, width, layers)
    m1 = [[np.zeros_like(p) for p in l] for l in net]; m2 = [[np.zeros_like(p) for p in l] for l in net]
    for t in range(1, steps + 1):
        y = past[rng.integers(len(past), size=batch)]
        f = rng.random(batch) < .5; y = np.where(f[:, None, None], y.transpose(0, 2, 1), y)
        mask = holes(rng, batch, rng.integers(low, high + 1, size=batch)); ask = ~mask
        out, keep = forward(net, look(y, mask))
        g = ((out - (y - 10) / 4) * ask * 2 / ask.sum()).astype(np.float32)
        lr = rate * min(1, t / 200) * .5 * (1 + np.cos(np.pi * t / steps))
        for l, a, b, gr in zip(net, m1, m2, slopes(net, keep, g)):
            for j in (0, 1):
                a[j] += .1 * (gr[j] - a[j]); b[j] += .001 * (gr[j] ** 2 - b[j])
                l[j] -= lr * (a[j] / (1 - .9 ** t) / (np.sqrt(b[j] / (1 - .999 ** t)) + 1e-8) + decay * l[j] * (j == 0))
        if watch and t % watch[0] == 0: watch[1](t, net)
    return net

def check():
    rng = np.random.default_rng(0); net = init(rng, 5, 2, np.float64)
    x = rng.normal(size=(3, 4, 4, 2)); t = rng.normal(size=(3, 4, 4)); worst = 0
    loss = lambda: .5 * ((forward(net, x)[0] - t) ** 2).sum()
    out, keep = forward(net, x); s = slopes(net, keep, out - t)
    for l, gl in zip(net, s):
        for p, g in zip(l, gl):
            for i in rng.choice(p.size, min(8, p.size), replace=False):
                o = p.flat[i]; p.flat[i] = o + 1e-6; u = loss(); p.flat[i] = o - 1e-6; d = loss(); p.flat[i] = o
                worst = max(worst, abs((u - d) / 2e-6 - g.flat[i]))
    return worst
