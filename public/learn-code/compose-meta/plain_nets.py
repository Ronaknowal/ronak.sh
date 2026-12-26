"""Plain networks that have no past festivals.

alone:  one small network per festival, trained on that festival's seen squares only.
        Input: which piece before and which piece after (8 zeros and ones). With pair_numbers=True the input is
        the number of the pair instead (16 zeros and ones): then nothing is shared between squares.
pooled: ONE network for a pool of new festivals. Every piece of every festival gets a short learned list of
        numbers; two lists go in, minutes come out. The joiner is shared, so it learns across the pooled festivals.
"""
import numpy as np

PIECES = np.array([[float(i == r) for r in range(4)] + [float(j == c) for c in range(4)] for i in range(4) for j in range(4)])
PAIRS = np.eye(16)


def alone(grids, masks, seed, decay=0.01, width=64, steps=400, rate=0.01, pair_numbers=False):
    x = PAIRS if pair_numbers else PIECES
    rng = np.random.default_rng([seed, 8])
    n, d = len(grids), x.shape[1]
    f = np.float32
    x, t, m = x.astype(f), ((grids.reshape(n, 16) - 10) / 4).astype(f), masks.reshape(n, 16).astype(f)
    k = m.sum(1, keepdims=True)
    p = [(rng.normal(size=(n, d, width)) * 0.5).astype(f), np.zeros((n, 1, width), f), (rng.normal(size=(n, width)) / np.sqrt(width)).astype(f), np.zeros((n, 1), f)]
    decay, rate = f(decay), f(rate)
    a, b = [np.zeros_like(v) for v in p], [np.zeros_like(v) for v in p]
    run = lambda: np.tensordot(x, p[0], axes=(1, 1)).transpose(1, 0, 2) + p[1]          # n, 16, width
    for s in range(1, steps + 1):
        z = run()
        h = np.maximum(z, 0)
        g = ((h * p[2][:, None, :]).sum(2) + p[3] - t) * m * 2 / k                          # n, 16
        back = g[:, :, None] * p[2][:, None, :] * (z > 0)                                   # n, 16, width
        grads = [np.tensordot(x, back, axes=(0, 1)).transpose(1, 0, 2) + decay * p[0], back.sum(1, keepdims=True),
                 (h * g[:, :, None]).sum(1) + decay * p[2], g.sum(1, keepdims=True)]
        for v, m1, m2, grad in zip(p, a, b, grads):
            m1 += f(0.1) * (grad - m1)
            m2 += f(0.001) * (grad * grad - m2)
            v -= rate * (m1 / f(1 - 0.9 ** s)) / (np.sqrt(m2 / f(1 - 0.999 ** s)) + f(1e-8))
    return ((np.maximum(run(), 0) * p[2][:, None, :]).sum(2) + p[3]).reshape(n, 4, 4).astype(float) * 4 + 10


def pooled(grids, masks, seed, steps=3000, rate=0.003, d=4, width=88, at_once=64, decay=30.0):
    n = len(grids)
    rng = np.random.default_rng([seed, 7])
    lists = (0.3 * rng.normal(size=(n, 2, 4, d))).astype(np.float32)
    l1, l2, used = np.zeros_like(lists), np.zeros_like(lists), np.zeros(n)
    sizes = [2 * d, width, width, 1]
    net = [[(rng.normal(size=(i, o)) * np.sqrt(2 / i) * (0.1 if o == 1 else 1)).astype(np.float32), np.zeros(o, np.float32)] for i, o in zip(sizes, sizes[1:])]
    m1 = [[np.zeros_like(p) for p in layer] for layer in net]
    m2 = [[np.zeros_like(p) for p in layer] for layer in net]

    def inputs(e):
        return np.concatenate([np.repeat(e[:, 0], 4, 1), np.tile(e[:, 1], (1, 4, 1))], -1).reshape(len(e) * 16, 2 * d)

    def forward(x):
        acts = [x]
        for k, (w, b) in enumerate(net):
            x = x @ w + b
            if k < len(net) - 1:
                x = np.maximum(x, 0)
            acts.append(x)
        return acts

    for t in range(1, steps + 1):
        idx = np.unique(rng.integers(0, n, min(at_once, n)))
        e = lists[idx]
        acts = forward(inputs(e))
        m = masks[idx].reshape(-1, 1)
        g = ((acts[-1] - (grids[idx].reshape(-1, 1) - 10) / 4) * m * 2 / m.sum()).astype(np.float32)
        lr = rate * min(1, t / 200) * 0.5 * (1 + np.cos(np.pi * t / steps))
        grads = []
        for k in range(2, -1, -1):
            grads.append((acts[k].T @ g, g.sum(0)))
            g = g @ net[k][0].T
            if k:
                g = g * (acts[k] > 0)
        for layer, a, c, grad in zip(net, m1, m2, grads[::-1]):
            for j in (0, 1):
                a[j] += 0.1 * (grad[j] - a[j])
                c[j] += 0.001 * (grad[j] ** 2 - c[j])
                layer[j] -= lr * a[j] / (1 - 0.9 ** t) / (np.sqrt(c[j] / (1 - 0.999 ** t)) + 1e-8)
        g = g.reshape(len(idx), 4, 4, 2 * d)
        ge = np.stack([g[..., :d].sum(2), g[..., d:].sum(1)], 1) * len(idx) + decay * e
        used[idx] += 1
        s = used[idx][:, None, None, None]
        l1[idx] += 0.1 * (ge - l1[idx])
        l2[idx] += 0.01 * (ge ** 2 - l2[idx])
        lists[idx] -= 5 * lr * l1[idx] / (1 - 0.9 ** s) / (np.sqrt(l2[idx] / (1 - 0.99 ** s)) + 1e-8)
    return forward(inputs(lists))[-1].reshape(n, 4, 4).astype(float) * 4 + 10


def pooled_small(grids, masks, seed, size, steps=3000, rate=0.003, d=4, width=88, decay=30.0):
    """The pooled network for small pools: the festivals are cut into consecutive pools of `size` (at most 64),
    and every pool gets a network of its own. All pools are trained side by side; every step uses every festival
    of the pool. Same joiner, same settings as `pooled`."""
    n = len(grids)
    pools = n // size
    assert pools * size == n and size <= 64
    f = np.float32
    rng = np.random.default_rng([seed, 7, size])
    lists = (0.3 * rng.normal(size=(pools, size, 2, 4, d))).astype(f)
    l1, l2 = np.zeros_like(lists), np.zeros_like(lists)
    sizes = [2 * d, width, width, 1]
    net = [[(rng.normal(size=(pools, i, o)) * np.sqrt(2 / i) * (0.1 if o == 1 else 1)).astype(f), np.zeros((pools, 1, o), f)] for i, o in zip(sizes, sizes[1:])]
    m1 = [[np.zeros_like(p) for p in layer] for layer in net]
    m2 = [[np.zeros_like(p) for p in layer] for layer in net]
    target = ((grids.reshape(pools, size * 16, 1) - 10) / 4).astype(f)
    m = masks.reshape(pools, size * 16, 1).astype(f)
    scale = 2 / m.sum(1, keepdims=True)

    def inputs(e):
        return np.concatenate([np.repeat(e[:, :, 0], 4, 2), np.tile(e[:, :, 1], (1, 1, 4, 1))], -1).reshape(pools, size * 16, 2 * d)

    def forward(x):
        acts = [x]
        for k, (w, b) in enumerate(net):
            x = x @ w + b
            if k < len(net) - 1:
                x = np.maximum(x, 0)
            acts.append(x)
        return acts

    for t in range(1, steps + 1):
        acts = forward(inputs(lists))
        g = (acts[-1] - target) * m * scale
        lr = f(rate * min(1, t / 200) * 0.5 * (1 + np.cos(np.pi * t / steps)))
        grads = []
        for k in range(2, -1, -1):
            grads.append((acts[k].transpose(0, 2, 1) @ g, g.sum(1, keepdims=True)))
            g = g @ net[k][0].transpose(0, 2, 1)
            if k:
                g = g * (acts[k] > 0)
        for layer, a, c, grad in zip(net, m1, m2, grads[::-1]):
            for j in (0, 1):
                a[j] += f(0.1) * (grad[j] - a[j])
                c[j] += f(0.001) * (grad[j] ** 2 - c[j])
                layer[j] -= lr * a[j] / f(1 - 0.9 ** t) / (np.sqrt(c[j] / f(1 - 0.999 ** t)) + f(1e-8))
        g = g.reshape(pools, size, 4, 4, 2 * d)
        ge = np.stack([g[..., :d].sum(3), g[..., d:].sum(2)], 2) * f(size) + f(decay) * lists
        l1 += f(0.1) * (ge - l1)
        l2 += f(0.01) * (ge ** 2 - l2)
        lists -= 5 * lr * l1 / f(1 - 0.9 ** t) / (np.sqrt(l2 / f(1 - 0.99 ** t)) + f(1e-8))
    return forward(inputs(lists))[-1].reshape(n, 4, 4).astype(float) * 4 + 10
