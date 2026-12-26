"""Two small networks, many settings side by side, plain NumPy.

Reader: look and three readings go in, the scale's line comes out.
Start and step: the look goes in and gives a starting line. A learned share per
number then moves the answer towards the scale's own line.
"""
import numpy as np
from scales import *

UNIT, HIDDEN, BATCH = 40.0, 48, 32


def numbers(arms, key, default=0.0):
    return np.array([a.get(key, default) for a in arms], np.float32)[:, None, None]


def new_weights(r, arms, inputs):
    def w(i, o, size=1.0):
        return np.repeat((size * r.normal(size=(1, i, o)) / np.sqrt(i)).astype(np.float32), arms, 0)

    def b(o):
        return np.zeros((arms, 1, o), np.float32)
    return [w(inputs, HIDDEN), b(HIDDEN), w(HIDDEN, HIDDEN), b(HIDDEN), w(HIDDEN, 2, 0.1), b(2)]


def forward(p, x):
    h1 = np.tanh(x @ p[0] + p[1])
    h2 = np.tanh(h1 @ p[2] + p[3])
    return h1, h2, h2 @ p[4] + p[5]


def backward(p, x, h1, h2, g):
    b2 = g @ p[4].transpose(0, 2, 1) * (1 - h2 * h2)
    b1 = b2 @ p[2].transpose(0, 2, 1) * (1 - h1 * h1)
    return [x.transpose(0, 2, 1) @ b1, b1.sum(1, keepdims=True), h1.transpose(0, 2, 1) @ b2,
            b2.sum(1, keepdims=True), h2.transpose(0, 2, 1) @ g, g.sum(1, keepdims=True)]


def train(kind, world, arms, stops, seed, slopes=None):
    """arms: list of dicts with rate, decay, tau (imagined scales), look_decay,
    held (share of the scales kept for learning the step), and look=0 to hide the
    look, share=0 to forbid the step. Returns {stop: function(look, readings)}."""
    r = np.random.default_rng(seed)
    a = len(arms)
    rate, decay, tau, held = (numbers(arms, k) for k in ("rate", "decay", "tau", "held"))
    look_decay, sees = numbers(arms, "look_decay"), numbers(arms, "look", 1.0)
    look, photos = world["look"].astype(np.float32), (world["photos"] / UNIT).astype(np.float32)
    n, _, per = photos.shape
    line, fit, spread = LINE.astype(np.float32), FIT.T.astype(np.float32), (SPREAD / UNIT).astype(np.float32)
    reader = kind == "reader"
    p = new_weights(r, a, LOOKS + 3 if reader else LOOKS)
    if not reader:
        may_step = numbers(arms, "share", 1.0)
        p.append(np.repeat(0.5 * may_step, 2, 2))
    m, v = [np.zeros_like(q) for q in p], [np.zeros_like(q) for q in p]
    from_look = np.zeros((1, p[0].shape[1], 1), np.float32)
    from_look[0, :LOOKS] = 1
    first = n - np.round(n * held).astype(int)      # scales from here on teach only the step

    def model(q):
        q = [x.copy() for x in q]

        def ask(look, readings):
            look, readings = np.repeat(look[None], a, 0).astype(np.float32), (readings / UNIT).astype(np.float32)
            if reader:
                x = np.concatenate([look * sees, np.repeat(readings[None], a, 0)], 2)
                return forward(q, x)[2] * UNIT
            start = forward(q, look)[2]
            return (start + q[6] * ((readings @ fit)[None] - start)) * UNIT
        return ask

    models = {0: model(p)}
    for t in range(1, max(stops) + 1):
        i = r.integers(0, n, BATCH)
        order = r.random((BATCH, 3, per)).argsort(2)
        y = np.take_along_axis(photos[i], order, 2)
        shift = tau * ((r.normal(size=(BATCH, 2)).astype(np.float32) * spread) @ line.T)
        example, judge = y[:, :, 0] + shift, y[:, :, 1:].mean(2) + shift
        c = np.repeat(look[i][None], a, 0)
        if reader:
            x = np.concatenate([c * sees, example], 2)
            h1, h2, out = forward(p, x)
            g = backward(p, x, h1, h2, 2 * (out @ line.T - judge) @ line / (3 * BATCH))
        else:
            own = example @ fit
            h1, h2, start = forward(p, c)
            out = start + p[6] * (own - start)
            e = 2 * (out @ line.T - judge) @ line / (3 * BATCH)
            seen, split = i[None, :, None] < first, held > 0
            step_slope = (e * (own - start) * np.where(split, ~seen, True)).sum(1, keepdims=True) * may_step
            # with held-out scales the start is taught as a plain model on its own scales
            plain = 2 * (start @ line.T - judge) @ line / (3 * BATCH) * seen
            g = backward(p, c, h1, h2, np.where(split, plain, e * (1 - p[6]))) + [step_slope]
        if slopes is not None:
            slopes(p, g, locals())
        for k in range(len(p)):
            m[k] = 0.9 * m[k] + 0.1 * g[k]
            v[k] = 0.99 * v[k] + 0.01 * g[k] ** 2
            if k in (0, 2, 4):
                p[k] *= 1 - rate * (decay + (look_decay * from_look if k == 0 else 0))
            p[k] -= rate * (m[k] / (1 - 0.9 ** t)) / (np.sqrt(v[k] / (1 - 0.99 ** t)) + 1e-6)
        if t in stops:
            models[t] = model(p)
    return models


def readings_of(world, ask):
    """What we write down about each network."""
    new, past = ask(world["new_look"], world["new_examples"]), ask(world["look"], world["past_examples"])
    other = np.roll(world["new_examples"], 1, 0)
    moved, change = ask(world["new_look"], other) - new, own_line(other) - own_line(world["new_examples"])
    middle = np.repeat(world["photos"].mean((0, 2))[None], len(new[0]), 0)
    away = ask(world["new_look"], middle)
    photos = world["photos"]
    score = ask(world["look"], photos[:, :, 0])
    return [dict(past=typical_miss(past[k], world["line"]), new=typical_miss(new[k], world["new_line"]),
                 reaction=[float(x) for x in (moved[k] * change).sum(0) / (change ** 2).sum(0)],
                 away=typical_miss(away[k], world["new_line"]),
                 training=typical_miss(score[k], own_line(photos[:, :, 1:].mean(2)))) for k in range(len(new))]
