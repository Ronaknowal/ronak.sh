"""Same network as table_reader, about the same numbers, less copying: own cell, row average, column average, grid average
each have their own weights; row weights touch 4 averages, not 16 cells."""
import numpy as np
from world import holes

def look(y, mask): return np.stack([(y - 10) / 4 * mask, mask.astype(float)], -1).astype(np.float32)

def init(rng, width, layers, dtype=np.float32):
    s = [2] + [width] * layers + [1]
    return [[(rng.normal(size=(4, i, o)) * np.sqrt(1 / i) * (.1 if o == 1 else .7)).astype(dtype), np.zeros(o, dtype)] for i, o in zip(s, s[1:])]

def forward(net, x):
    keep = []
    for k, (w, b) in enumerate(net):
        n, _, _, i = x.shape; r = x.mean(2); c = x.mean(1); a = r.mean(1)
        z = (x.reshape(-1, i) @ w[0]).reshape(n, 4, 4, -1); z += (r.reshape(-1, i) @ w[1]).reshape(n, 4, 1, -1)
        z += (c.reshape(-1, i) @ w[2]).reshape(n, 1, 4, -1); z += (a @ w[3] + b)[:, None, None]
        keep.append((x, r, c, a, z)); x = np.maximum(z, 0) if k < len(net) - 1 else z
    return x[..., 0], keep

def slopes(net, keep, g):
    out = [None] * len(net); g = g[..., None]
    for k in range(len(net) - 1, -1, -1):
        x, r, c, a, z = keep[k]; w = net[k][0]; n, i, o = len(x), w.shape[1], w.shape[2]
        if k < len(net) - 1: g = g * (z > 0)
        gr, gc = g.sum(2), g.sum(1); ga = gr.sum(1)
        out[k] = [np.stack([x.reshape(-1, i).T @ g.reshape(-1, o), r.reshape(-1, i).T @ gr.reshape(-1, o), c.reshape(-1, i).T @ gc.reshape(-1, o), a.T @ ga]), ga.sum(0)]
        if k:
            back = (g.reshape(-1, o) @ w[0].T).reshape(x.shape); back += (gr.reshape(-1, o) @ w[1].T).reshape(n, 4, 1, i) / 4
            back += (gc.reshape(-1, o) @ w[2].T).reshape(n, 1, 4, i) / 4; back += (ga @ w[3].T)[:, None, None] / 16; g = back
    return out

def answer(net, y, mask): return forward(net, look(y, mask))[0].astype(float) * 4 + 10

def practise(past, seed, steps, rate, width=32, layers=3, batch=64, decay=0., low=4, high=15, watch=None):
    rng = np.random.default_rng([seed, 6]); net = init(rng, width, layers); past = past.astype(np.float32)
    m1 = [[np.zeros_like(p) for p in l] for l in net]; m2 = [[np.zeros_like(p) for p in l] for l in net]
    for t in range(1, steps + 1):
        y = past[rng.integers(len(past), size=batch)]
        f = rng.random(batch) < .5; y = np.where(f[:, None, None], y.transpose(0, 2, 1), y)
        mask = holes(rng, batch, rng.integers(low, high + 1, size=batch)); ask = ~mask
        out, keep = forward(net, look(y, mask))
        g = ((out - (y - 10) / 4) * ask * np.float32(2 / ask.sum()))
        lr = float(rate * min(1, t / 200) * .5 * (1 + np.cos(np.pi * t / steps))); u1, u2 = 1 - .9 ** t, 1 - .999 ** t
        for l, a, b, gr in zip(net, m1, m2, slopes(net, keep, g)):
            for j in (0, 1):
                a[j] += .1 * (gr[j] - a[j]); b[j] += .001 * (gr[j] ** 2 - b[j])
                l[j] -= lr / u1 * a[j] / (np.sqrt(b[j] / u2) + 1e-8) + (lr * decay * l[j] if j == 0 else 0)
        if watch and t % watch[0] == 0: watch[1](t, net)
    return net

def check():
    rng = np.random.default_rng(0); net = init(rng, 5, 2, np.float64)
    x = rng.normal(size=(3, 4, 4, 2)); t = rng.normal(size=(3, 4, 4)); worst = 0; big = 0
    loss = lambda: .5 * ((forward(net, x)[0] - t) ** 2).sum()
    out, keep = forward(net, x); s = slopes(net, keep, out - t)
    for l, gl in zip(net, s):
        for p, g in zip(l, gl):
            for i in rng.choice(p.size, min(12, p.size), replace=False):
                o = p.flat[i]; p.flat[i] = o + 1e-6; u = loss(); p.flat[i] = o - 1e-6; d = loss(); p.flat[i] = o
                worst = max(worst, abs((u - d) / 2e-6 - g.flat[i])); big = max(big, abs(g.flat[i]))
    return worst, big
if __name__ == '__main__':
    import time; from world import draw
    print('slope check: worst error, largest slope', check())
    past = draw(np.random.default_rng(1), 500)[2]; t0 = time.process_time(); practise(past, 1, 300, .003)
    print('ms per step', round((time.process_time() - t0) / .3, 2))
