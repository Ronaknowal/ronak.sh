"""A small network with fixed layers between the layers that move. All houses of a group are handled together, NumPy only.

y = W3' tanh( T2' (W2' tanh( T1' (W1' x + b1) ) + b2) ) + b3
Moving in a task: W1 b1 W2 b2 W3 b3 (337 numbers). Fixed in a task: T1, T2 (16 x 16 each, start: identity)."""
import numpy as np

WIDTH, STEPS, DAYS = 16, 10, 20


def demand(p, x, bend=6.0):
    """Heat demand of a house over outside warmth and wind, both scaled to -1 .. 1."""
    column = lambda v: v[:, None]
    warmth, wind = x[..., 0], x[..., 1]
    heating = np.logaddexp(0, bend * (column(p['base']) - warmth)) / bend
    return column(p['loss']) * (1 + column(p['wind']) * wind) * heating * 1.6 + column(p['sun']) * warmth - .9


def draw(rng, houses, days, noise=.1):
    p = dict(loss=rng.uniform(.6, 1.8, houses), wind=rng.uniform(0, .8, houses), base=rng.uniform(-.3, .9, houses), sun=rng.uniform(-.4, .4, houses))
    x = rng.uniform(-1, 1, (houses, days, 2))
    return x, demand(p, x) + noise * rng.normal(size=(houses, days)), p


def first_weights(rng):
    return [rng.normal(size=(2, WIDTH)), rng.uniform(-1, 1, WIDTH), rng.normal(size=(WIDTH, WIDTH)) / np.sqrt(WIDTH), np.zeros(WIDTH),
            rng.normal(size=(WIDTH, 1)) / np.sqrt(WIDTH), np.zeros(1)]


def copies(start, houses):
    return [np.broadcast_to(w, (houses,) + w.shape).copy() for w in start]


def forward(a, T, x):
    W1, b1, W2, b2, W3, b3 = a
    h1 = x @ W1 + b1[:, None]
    o1 = np.tanh(h1 @ T[0])
    h2 = o1 @ W2 + b2[:, None]
    o2 = np.tanh(h2 @ T[1])
    return (o2 @ W3 + b3[:, None])[..., 0], (h1, o1, h2, o2)


def slopes(a, T, x, y, fixed_too=False, seed=None):
    """Half the mean squared error of every house, its slope in the moving weights, and (summed over houses) in T."""
    f, (h1, o1, h2, o2) = forward(a, T, x)
    miss = f - y
    d = ((miss if seed is None else seed) / x.shape[1])[..., None]
    turn = lambda q: np.swapaxes(q, 1, 2)
    g = [None] * 6
    g[4], g[5] = turn(o2) @ d, d.sum(1)
    d2 = (d @ turn(a[4])) * (1 - o2 ** 2)
    back = d2 @ T[1].T
    g[2], g[3] = turn(o1) @ back, back.sum(1)
    d1 = (back @ turn(a[2])) * (1 - o1 ** 2)
    back = d1 @ T[0].T
    g[0], g[1] = turn(x) @ back, back.sum(1)
    gT = [np.tensordot(h1, d1, ((0, 1), (0, 1))), np.tensordot(h2, d2, ((0, 1), (0, 1)))] if fixed_too else [0, 0]
    return .5 * (miss ** 2).mean(1), g, gT


def curvature_times(a, T, x, y, v):
    """How the slopes change along v: central difference of exact slopes."""
    e = 1e-4 / (np.sqrt(sum((q ** 2).reshape(len(q), -1).sum(1) for q in v)).mean() + 1e-12)
    _, gu, tu = slopes([w + e * q for w, q in zip(a, v)], T, x, y, True)
    _, gd, td = slopes([w - e * q for w, q in zip(a, v)], T, x, y, True)
    return [(p - q) / (2 * e) for p, q in zip(gu, gd)], [(p - q) / (2 * e) for p, q in zip(tu, td)]


def outer_slopes(start, T, step, houses, target):
    """Slopes for the start, the fixed layers T and the six steps.

    'local'       one step judged from every visited place, second-order term dropped (WarpGrad's equation 12)
    'local full'  the same with that term (equation 11)
    'walk'        back through all steps, as MAML and T-nets do"""
    x, y, xq, yq = houses
    n = len(x)
    a = copies(start, n)
    places, taken = [a], []
    gT, gstep = [0 * t for t in T], np.zeros(6)
    for _ in range(STEPS):
        _, g, _ = slopes(a, T, x, y)
        taken.append(g)
        a = [w - s * q for w, s, q in zip(a, step, g)]
        places.append(a)
        if target != 'walk':
            _, v, t = slopes(a, T, xq, yq, True)
            gstep -= np.array([(p * q).sum() / (n * STEPS) for p, q in zip(v, g)])
            gT = [p + q / (n * STEPS) for p, q in zip(gT, t)]
            if target == 'local full':
                _, t2 = curvature_times(places[-2], T, x, y, [s * q for s, q in zip(step, v)])
                gT = [p - q / (n * STEPS) for p, q in zip(gT, t2)]
    if target != 'walk':
        return None, gT, gstep
    _, v, gT = slopes(a, T, xq, yq, True)
    gT = [t / n for t in gT]
    for j in reversed(range(STEPS)):
        gstep -= np.array([(p * q).sum() / n for p, q in zip(v, taken[j])])
        h, t = curvature_times(places[j], T, x, y, [s * q for s, q in zip(step, v)])
        v, gT = [p - q for p, q in zip(v, h)], [p - q / n for p, q in zip(gT, t)]
    return [q.mean(0) for q in v], gT, gstep


class Adam:
    def __init__(self, rate):
        self.rate, self.t = rate, 0

    def __call__(self, p, g, fade):
        self.t += 1
        length = np.sqrt(sum((q ** 2).sum() for q in g))
        g = [q * min(1, 1 / (length + 1e-12)) for q in g]
        if self.t == 1:
            self.m, self.v = [0 * q for q in g], [0 * q for q in g]
        self.m = [.9 * m + .1 * q for m, q in zip(self.m, g)]
        self.v = [.999 * v + .001 * q * q for v, q in zip(self.v, g)]
        return [w - fade * self.rate * (m / (1 - .9 ** self.t)) / (np.sqrt(v / (1 - .999 ** self.t)) + 1e-8) for w, m, v in zip(p, self.m, self.v)]


def train(start, T, step, seed, target='walk', learn=('T', 'step'), updates=400, rate=.005, group=16, one_step=False):
    """Learn any of 'start', 'T', 'step' from fresh past houses: 20 days to learn from, 20 to judge."""
    rng = np.random.default_rng(seed)
    start, T, logs = [w.copy() for w in start], [t.copy() for t in T], np.log(step)
    move_start, move_T, move_step = Adam(rate), Adam(rate), Adam(.02)
    for u in range(updates):
        x, y, _ = draw(rng, group, 2 * DAYS)
        gs, gT, gl = outer_slopes(start, T, np.exp(logs), (x[:, :DAYS], y[:, :DAYS], x[:, DAYS:], y[:, DAYS:]), target)
        fade = .5 * (1 + np.cos(np.pi * u / updates))
        if 'start' in learn:
            start = move_start(start, gs, fade)
        if 'T' in learn:
            T = move_T(T, gT, fade)
        if 'step' in learn:
            gl = gl * np.exp(logs)
            logs = move_step([logs], [np.full(6, gl.sum()) if one_step else gl], fade)[0]
    return start, T, np.exp(logs)


def ordinary_start(seed, updates=1500, group=16):
    """One network trained on all past houses together: the common start of every arm."""
    start, T, move = first_weights(np.random.default_rng(1000 + seed)), [np.eye(WIDTH), np.eye(WIDTH)], Adam(.01)
    rng = np.random.default_rng(10 + seed)
    for u in range(updates):
        x, y, _ = draw(rng, group, 2 * DAYS)
        _, g, _ = slopes(copies(start, group), T, x, y)
        start = move(start, [q.mean(0) for q in g], .5 * (1 + np.cos(np.pi * u / updates)))
    return start, T
