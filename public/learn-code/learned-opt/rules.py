"""Drift maps: many small networks trained side by side, and update rules with numbers of their own.

A rule turns the slope of every weight into a change. theta, one row per tried version, holds the rule's numbers.
Every version sees the same pianos, the same starts and the same readings.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np

F = np.float32
CAP = 1e3


def make_pianos(rng, n, loud=1.0):
    """Invented drift curves: three waves with random direction, speed, shift and height."""
    return dict(w=rng.normal(0, 2.5, (n, 3, 2)).astype(F), b=rng.uniform(0, 2 * np.pi, (n, 3)).astype(F),
                a=(loud * rng.normal(0, 1, (n, 3)) / np.sqrt(1.5)).astype(F))


def drift(piano, x):
    """x [pianos, readings, (warmth, dampness)] -> drift [pianos, readings]"""
    waves = np.sin(np.matmul(x, piano["w"].transpose(0, 2, 1)) + piano["b"][:, None])
    return np.matmul(waves, piano["a"][..., None])[..., 0]


class Net:
    """The weights of one network lie in one flat row. Blocks: weights and offsets of each layer."""
    def __init__(self, sizes=(2, 16, 1), unit="tanh"):
        self.sizes, self.unit = sizes, unit
        self.shapes, self.cuts, k = list(zip(sizes[:-1], sizes[1:])), [], 0
        for a, b in self.shapes:
            self.cuts.append((k, k + a * b, k + a * b + b)); k += a * b + b
        self.dim, self.block = k, np.zeros(k, int)
        for j, (i, m, e) in enumerate(self.cuts):       # hidden layers share blocks 0 and 1, the last layer has 2 and 3
            last = 2 if j == len(self.cuts) - 1 else 0
            self.block[i:m], self.block[m:e] = last, last + 1

    def start(self, rng, n):
        w = np.zeros((n, self.dim), F)
        for (a, b), (i, m, _) in zip(self.shapes, self.cuts):
            w[:, i:m] = rng.normal(0, 1 / np.sqrt(a), (n, a * b))
        return w

    def forward(self, w, x):
        n, h, kept = len(w), x, []
        for j, ((a, b), (i, m, e)) in enumerate(zip(self.shapes, self.cuts)):
            z = np.matmul(h, w[:, i:m].reshape(n, a, b)) + w[:, None, m:e]
            out = z if j == len(self.shapes) - 1 else np.tanh(z) if self.unit == "tanh" else np.maximum(z, 0)
            kept.append((h, z)); h = out
        return h[..., 0], kept

    def slope(self, w, x, y):
        """Slope of half the mean squared error."""
        n, (p, kept) = len(w), self.forward(w, x)
        d, g = ((p - y) / x.shape[1])[..., None], np.empty_like(w)
        for j in range(len(self.shapes) - 1, -1, -1):
            (a, b), (i, m, e), h = self.shapes[j], self.cuts[j], kept[j][0]
            g[:, i:m], g[:, m:e] = np.matmul(h.transpose(0, 2, 1), d).reshape(n, -1), d.sum(1)
            if j:
                bend = 1 - h * h if self.unit == "tanh" else (kept[j - 1][1] > 0).astype(F)
                d = np.matmul(d, w[:, i:m].reshape(n, a, b).transpose(0, 2, 1)) * bend
        return g


def logit(b): return np.log(b / (1 - b))


class CosineAdam:
    """Adam with a cosine. Numbers: log step, two memories, then `knots` that bend the schedule, then one factor per block."""
    def __init__(self, knots=0, blocks=0):
        self.knots, self.blocks, self.count = knots, blocks, 3 + knots + blocks

    def common_start(self, step, memory):
        """The tuned plain rule. All further numbers start where they change nothing."""
        return np.r_[np.log(step), logit(memory), logit(.99), np.zeros(self.count - 3)]

    def begin(self, theta, shape, net):
        sig = lambda u: (1 / (1 + np.exp(-u)))[:, None, None].astype(F)
        self.net, self.log_step = net, theta[:, 0]
        self.b1, self.b2 = sig(theta[:, 1]), sig(np.minimum(theta[:, 2], 9))
        self.bend, self.factor = theta[:, 3:3 + self.knots], theta[:, 3 + self.knots:]
        self.m, self.v = np.zeros(shape, F), np.zeros(shape, F)

    def direction(self, g, t):
        self.m = self.b1 * self.m + (1 - self.b1) * g
        self.v = self.b2 * self.v + (1 - self.b2) * g * g
        self.size = np.sqrt(self.v / (1 - self.b2 ** (t + 1))) + F(1e-8)
        return self.m / (1 - self.b1 ** (t + 1)) / self.size

    def step(self, clock):
        r = self.log_step
        if self.knots:
            q = min(clock, 1.0) * (self.knots - 1); i = min(int(q), self.knots - 2)
            r = r + (1 - q + i) * self.bend[:, i] + (q - i) * self.bend[:, i + 1]
        r = np.exp(np.clip(r, -14, 5))[:, None, None] * .5 * (1 + np.cos(np.pi * min(clock, 1)))
        if self.blocks:
            r = r * np.exp(self.factor[:, self.net.block])[:, None, :]
        return r.astype(F)

    def change(self, w, g, t, clock):
        return -self.step(clock) * self.direction(g, t)


class NetworkRule(CosineAdam):
    """A small network, the same for every weight, scales Adam's direction and may add a push of its own."""
    HIDDEN, MEMORIES, SEEN = 12, (.5, .98), 8

    def __init__(self):
        super().__init__()
        self.count = 3 + self.SEEN * self.HIDDEN + self.HIDDEN + 2 * self.HIDDEN + 2

    def common_start(self, step, memory):
        theta = super().common_start(step, memory)      # last layer 0: scale 1, push 0
        theta[3:3 + self.SEEN * self.HIDDEN] = np.random.default_rng(5).normal(0, self.SEEN ** -.5, self.SEEN * self.HIDDEN)
        return theta

    def begin(self, theta, shape, net):
        super().begin(theta[:, :3], shape, net)
        P, I, H, q = len(theta), self.SEEN, self.HIDDEN, theta[:, 3:].astype(F); k = I * H
        self.A, self.a0 = q[:, :k].reshape(P, I, H), q[:, None, k:k + H]
        self.B, self.b0 = q[:, k + H:k + 3 * H].reshape(P, H, 2), q[:, None, k + 3 * H:]
        self.averages = [np.zeros(shape, F) for _ in self.MEMORIES]

    def change(self, w, g, t, clock):
        d, (P, M, N) = self.direction(g, t), g.shape
        seen = [d, np.clip(g / self.size, -5, 5)]
        for j, b in enumerate(self.MEMORIES):
            self.averages[j] = F(b) * self.averages[j] + F(1 - b) * g
            seen.append(self.averages[j] / F(1 - b ** (t + 1)) / self.size)
        seen += [np.log(self.size) * F(.3) + F(1), np.log(np.abs(w) + F(1e-3)) * F(.3) + F(.5),
                 np.full_like(g, 2 * min(clock, 1.5) - 1), np.full_like(g, np.exp(-10 * clock))]
        h = np.tanh(np.matmul(np.stack(seen, -1).reshape(P, M * N, self.SEEN), self.A) + self.a0)
        out = (np.matmul(h, self.B) + self.b0).reshape(P, M, N, 2)
        self.last = scale, push = np.exp(np.clip(out[..., 0], -8, 4)), out[..., 1]
        return -self.step(clock) * scale * (d + push)


class Speeds(CosineAdam):
    """Adam's direction times a table of speeds, one per turn and block: what is left of a rule if only that is kept."""
    def __init__(self, table): super().__init__(); self.table = table
    def change(self, w, g, t, clock): return -F(1) * self.table[t][self.net.block].astype(F) * self.direction(g, t)


RULES = {"schedule": lambda: CosineAdam(8), "blocks": lambda: CosineAdam(8, 4), "network": NetworkRule}


def train(rule, theta, net, piano, w0, turns, rng, watch=None):
    """Error of every version (rows) on every piano (columns) after `turns`, on 96 noise-free points."""
    theta = np.atleast_2d(theta); P, M, N = len(theta), len(w0), net.dim
    w = np.broadcast_to(w0, (P, M, N)).copy(); rule.begin(theta, w.shape, net)
    tile = lambda z: np.broadcast_to(z, (P,) + z.shape).reshape((P * M,) + z.shape[1:])
    points = np.broadcast_to(np.random.default_rng(1).uniform(-1, 1, (1, 96, 2)).astype(F), (M, 96, 2))
    with np.errstate(all="ignore"):
        for t in range(turns):
            x = rng.uniform(-1, 1, (M, 8, 2)).astype(F)
            y = drift(piano, x) + F(.1) * rng.standard_normal((M, 8), F)
            g = net.slope(w.reshape(-1, N), tile(x), tile(y)).reshape(P, M, N)
            u = rule.change(w, g, t, t / turns); w = w + u
            if watch is not None: watch(t, u, rule)
        e = ((net.forward(w.reshape(-1, N), tile(points))[0] - tile(drift(piano, points))) ** 2).mean(1).reshape(P, M)
    return np.where(np.isfinite(e), np.minimum(e, CAP), CAP)


def exam(rule, theta, net, turns, seed, n, loud=1.0, watch=None):
    """log10 of the error on n fresh pianos."""
    rng = np.random.default_rng(seed); piano = make_pianos(rng, n, loud)
    return np.log10(train(rule, theta, net, piano, net.start(rng, n), turns, rng, watch))


def learn(rule, theta, net, updates, turns, seed, pairs=16, pianos=2, spread=.1, eta=.03):
    """Outer loop: mirrored pairs on whole trainings, Adam with a cosine on the rule's numbers."""
    rng = np.random.default_rng(seed); theta = theta.copy(); m = v = 0; history = []
    for u in range(updates):
        eps = rng.normal(0, spread, (pairs, len(theta))); piano = make_pianos(rng, pianos); w0 = net.start(rng, pianos)
        L = np.log10(train(rule, np.r_[theta + eps, theta - eps], net, piano, w0, turns, rng)).mean(1)
        g = ((L[:pairs] - L[pairs:])[:, None] * eps).mean(0) / (2 * spread ** 2)
        m, v = .9 * m + .1 * g, .99 * v + .01 * g * g
        theta -= eta * .5 * (1 + np.cos(np.pi * u / updates)) * m / (1 - .9 ** (u + 1)) / (np.sqrt(v / (1 - .99 ** (u + 1))) + 1e-8)
        history.append(L.mean())
    return theta, np.array(history)
