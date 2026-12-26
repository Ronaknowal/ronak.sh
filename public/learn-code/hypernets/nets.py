"""Seven ways to tell a small network about its task, in NumPy, with the slopes written out by hand.

One class covers them all. The main net has layers  y -> relu(((y W + b) * scale) + shift).
A writer (two bent layers of width H) reads the paper's 4 numbers and may write, for each paper,
additions to the tables W, scales and shifts. What is not written is shared by all papers.

    joined    input (colour, paper);                       nothing is written
    products  input (colour, paper, colour x paper);       nothing is written
    curves    like products, with Legendre polynomials P1 to Pd of the paper's numbers in place of the numbers
    shifts    shifts of all hidden layers are written
    scales    scales and shifts of all hidden layers are written
    first     the first table and its shifts are written
    tables    all tables and all shifts are written
All arrays carry the runs in front: weights (runs, a, b), data (runs, papers, colours, numbers)."""
import numpy as np
from shop import generator

HANDED = ("joined", "products", "curves")                       # the paper goes in with the colour, nothing is written
WAYS = HANDED + ("plain", "shifts", "scales", "first", "tables")


def written(arm, hidden):
    """what the writer puts out for a main net with so many hidden layers"""
    return {"shifts": [("shift", i) for i in range(hidden)],
            "scales": [(what, i) for i in range(hidden) for what in ("scale", "shift")],
            "first": [("table", 0), ("shift", 0)],
            "tables": [(what, i) for i in range(hidden + 1) for what in ("table", "shift")]}.get(arm, [])


def curves(s, degree):
    """Legendre polynomials P1 to P_degree of every number: bent functions between -1 and 1, each unlike the others"""
    P = [np.ones_like(s), s]
    for n in range(1, degree):
        P.append(((2 * n + 1) * s * P[n] - n * P[n - 1]) / (n + 1))
    return np.concatenate(P[1:], -1)


def inputs(arm, s, x):
    if arm not in HANDED:
        return x
    paper = np.broadcast_to(s[:, :, None], x.shape[:3] + (s.shape[-1],))
    parts = [x, paper]
    if arm != "joined":
        parts.append((x[..., :, None] * paper[..., None, :]).reshape(x.shape[:3] + (-1,)))
    return np.concatenate(parts, -1)


class Net:
    def __init__(self, arm, width, writer, seeds, code=4, start="base", hidden=2, degree=0):
        """writer: width of the writer's two layers; hidden: number of hidden layers of the main net;
        degree: highest Legendre polynomial for the way curves"""
        self.arm, self.width, self.start, self.degree = arm, width, start, degree
        given = code * degree if arm == "curves" else code
        first = 3 if arm not in HANDED else 3 + given + (0 if arm == "joined" else 3 * given)
        self.sizes = [first] + [width] * hidden + [3]
        self.plan, at = [], 0
        for what, layer in written(arm, hidden):
            a, b = self.sizes[layer], self.sizes[layer + 1]
            n = a * b if what == "table" else b
            self.plan.append((what, layer, slice(at, at + n)))
            at += n
        self.outputs = at
        runs = [self._start(generator(seed, "start"), code, writer) for seed in seeds]
        self.p = {k: np.stack([r[k] for r in runs]).astype(np.float32) for k in runs[0]}

    def _start(self, g, code, H):
        p, last = {}, len(self.sizes) - 2
        gain = lambda layer: 1 if layer == last else 2
        for i, (a, b) in enumerate(zip(self.sizes, self.sizes[1:])):
            p[f"W{i}"] = g.normal(size=(a, b)) * np.sqrt(gain(i) / a)
            p[f"b{i}"] = np.zeros(b)
        if self.outputs:
            p["w0"], p["c0"] = g.normal(size=(code, H)) * np.sqrt(2 / code), np.zeros(H)
            p["w1"], p["c1"] = g.normal(size=(H, H)) * np.sqrt(2 / H), np.zeros(H)
            out = g.normal(size=(H, self.outputs))
            for what, layer, part in self.plan:
                want = gain(layer) / self.sizes[layer]          # the variance a table should have
                if what != "table":
                    out[:, part] *= 0.01
                elif self.start == "base":                       # shared table at the usual size + small written part
                    out[:, part] *= np.sqrt(0.1 * want / H)
                else:                                            # the whole table comes from the writer
                    p[f"W{layer}"] *= 0
                    q = 1 / 3                                    # mean square of the writer's signal at the start
                    out[:, part] *= np.sqrt(2 / H if self.start == "usual" else want / (H * q))
            p["w2"] = out
        return p

    def count(self):
        """trained weights of one run; a table that starts at zero and has a written part is still trained"""
        return sum(v[0].size for v in self.p.values())

    def forward(self, s, x):
        p, k = self.p, {}
        R, P, n = x.shape[:3]
        if self.outputs:
            k["s"] = s
            k["h0"] = np.maximum(0, s @ p["w0"] + p["c0"][:, None])
            k["h1"] = np.maximum(0, k["h0"] @ p["w1"] + p["c1"][:, None])
            o = k["h1"] @ p["w2"]
        part = {(what, layer): o[..., cut] for what, layer, cut in self.plan} if self.outputs else {}
        y = inputs(self.arm, curves(s, self.degree) if self.arm == "curves" else s, x)
        k["y"], k["u"], k["W"], k["scale"] = [], [], [], []
        for i in range(len(self.sizes) - 1):
            a, b = self.sizes[i], self.sizes[i + 1]
            k["y"].append(y)
            if ("table", i) in part:
                W = p[f"W{i}"][:, None] + part["table", i].reshape(R, P, a, b)
                u = y @ W
            else:
                W = p[f"W{i}"]
                u = (y.reshape(R, P * n, a) @ W).reshape(R, P, n, b)
            u = u + p[f"b{i}"][:, None, None]
            k["W"].append(W), k["u"].append(u)
            scale = 1 + part["scale", i][:, :, None] if ("scale", i) in part else None
            k["scale"].append(scale)
            if scale is not None:
                u = u * scale
            if ("shift", i) in part:
                u = u + part["shift", i][:, :, None]
            y = np.maximum(0, u) if i < len(self.sizes) - 2 else u
            k["y_out"] = y
            k.setdefault("on", []).append(u > 0)
        self.k = k
        return y

    def backward(self, slope):
        """slope: d loss / d output. Returns the slopes of all weights and of the paper's description."""
        p, k, g = self.p, self.k, {}
        R, P, n = slope.shape[:3]
        go = np.zeros((R, P, self.outputs), np.float32)
        place = {(what, layer): cut for what, layer, cut in self.plan}
        d = slope
        for i in reversed(range(len(self.sizes) - 1)):
            a, b = self.sizes[i], self.sizes[i + 1]
            if i < len(self.sizes) - 2:
                d = d * k["on"][i]
            if ("shift", i) in place:
                go[..., place["shift", i]] = d.sum(2)
            if ("scale", i) in place:
                go[..., place["scale", i]] = (d * k["u"][i]).sum(2)
                d = d * k["scale"][i]
            g[f"b{i}"] = d.sum((1, 2))
            y, W = k["y"][i], k["W"][i]
            if i == 0:
                self.first_slope = d                             # what the first layer receives: lets a reader of patches learn
            if ("table", i) in place:
                each = y.swapaxes(-1, -2) @ d                    # one slope for each written weight of each paper
                go[..., place["table", i]] = each.reshape(R, P, a * b)
                g[f"W{i}"] = each.sum(1)
                d = d @ W.swapaxes(-1, -2)
            else:
                flat = d.reshape(R, P * n, b)
                g[f"W{i}"] = y.reshape(R, P * n, a).swapaxes(-1, -2) @ flat
                d = (flat @ W.swapaxes(-1, -2)).reshape(R, P, n, a)
        if not self.outputs:
            return g, None
        g["w2"] = k["h1"].swapaxes(-1, -2) @ go
        d = go @ p["w2"].swapaxes(-1, -2) * (k["h1"] > 0)
        g["w1"], g["c1"] = k["h0"].swapaxes(-1, -2) @ d, d.sum(1)
        d = d @ p["w1"].swapaxes(-1, -2) * (k["h0"] > 0)
        g["w0"], g["c0"] = k["s"].swapaxes(-1, -2) @ d, d.sum(1)
        return g, d @ p["w0"].swapaxes(-1, -2)


class Adam:
    """Adam with decay beside the step (AdamW). Step size: 200 steps of warm-up, level, then a straight fall from 60% on."""

    def __init__(self, p, step, steps, decay=0.0):
        self.p, self.step, self.steps, self.decay, self.t = p, step, steps, decay, 0
        self.m = {k: np.zeros_like(v) for k, v in p.items()}
        self.v = {k: np.zeros_like(v) for k, v in p.items()}

    def rate(self):
        warm = min(1, self.t / min(200, self.steps / 5))
        return self.step * warm * (1 if self.t <= 0.6 * self.steps else max(0.02, (self.steps - self.t) / (0.4 * self.steps)))

    def move(self, g):
        self.t += 1
        r, a, b = self.rate(), 1 - 0.9 ** self.t, 1 - 0.999 ** self.t
        for k, p in self.p.items():
            m, v = self.m[k], self.v[k]
            m += 0.1 * (g[k] - m)
            v += 0.001 * (g[k] * g[k] - v)
            if self.decay:
                p *= 1 - r * self.decay
            p -= np.float32(r / a) * m / (np.sqrt(v / np.float32(b)) + 1e-8)


def widest(arm, writer, budget, **k):
    """the largest main width whose number of trained weights stays within the budget"""
    width = 2
    while Net(arm, width + 1, writer, [0], **k).count() <= budget:
        width += 1
    return width
