"""No data sheet: only a strip of 16 printed patches (colour, ink) of the new bleed paper.

A reader (two bent layers of 32) turns each patch into numbers, the numbers are averaged over the strip and give
a code of 8 numbers; the code then takes the place of the data sheet. Rivals: a net for each paper trained on its
16 patches, from fresh weights or from a net that fits the average paper; polynomials by ridge; the known ink curve.

python strip.py settings | final | rivals"""
import json, os, sys, time
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
from itertools import combinations_with_replacement
from nets import Adam, Net, widest
from shop import Exam, Shop, draw_colours, draw_papers, generator
from train import save

ARMS = {"joined": 2, "products": 2, "first": 12}
CODE, PATCHES = 8, 16


class Reader:
    def __init__(self, seeds, H=32):
        gs = [generator(s, "strip") for s in seeds]
        draw = lambda a, b, gain: np.stack([g.normal(size=(a, b)) * np.sqrt(gain / a) for g in gs]).astype(np.float32)
        zero = lambda b: np.zeros((len(seeds), b), np.float32)
        self.p = {"r0": draw(6, H, 2), "e0": zero(H), "r1": draw(H, H, 2), "e1": zero(H), "r2": draw(H, CODE, 1), "e2": zero(CODE)}

    def forward(self, strip):
        p, k = self.p, {}
        R, P, n, _ = strip.shape
        k["z"] = strip.reshape(R, P * n, 6)
        k["h0"] = np.maximum(0, k["z"] @ p["r0"] + p["e0"][:, None])
        k["h1"] = np.maximum(0, k["h0"] @ p["r1"] + p["e1"][:, None])
        k["mean"], self.k, self.shape = k["h1"].reshape(R, P, n, -1).mean(2), k, (R, P, n)
        return k["mean"] @ p["r2"] + p["e2"][:, None]

    def backward(self, d):
        p, k, g, (R, P, n) = self.p, self.k, {}, self.shape
        T = lambda a: a.swapaxes(-1, -2)
        g["r2"], g["e2"] = T(k["mean"]) @ d, d.sum(1)
        d = np.repeat(d @ T(p["r2"]) / n, n, axis=1) * (k["h1"] > 0)
        g["r1"], g["e1"] = T(k["h0"]) @ d, d.sum(1)
        d = d @ T(p["r1"]) * (k["h0"] > 0)
        g["r0"], g["e0"] = T(k["z"]) @ d, d.sum(1)
        return g


def strips(shop, generators, s, n=PATCHES):
    x = draw_colours(generators, s.shape[1], n)
    return np.concatenate([x, shop.ink(s, x)], -1)


def slope_of_input(net, d_first, arm):
    """slope for the code when it is handed in with the colour (joined, products)"""
    W, x = net.p["W0"], net.k["y"][0][..., :3]
    d = (d_first.reshape(len(W), -1, W.shape[2]) @ W.swapaxes(-1, -2)).reshape(d_first.shape[:3] + (W.shape[1],))
    by_code = d[..., 3:3 + CODE].sum(2)
    if arm == "products":
        by_code = by_code + (d[..., 3 + CODE:].reshape(d.shape[:3] + (3, CODE)) * x[..., None]).sum((2, 3))
    return by_code


def build(arm, seeds, budget):
    size = ARMS[arm]
    k, writer = (dict(hidden=size), 0) if arm in ("joined", "products") else ({}, size)
    return Net(arm, widest(arm, writer, budget, code=CODE, **k), writer, seeds, code=CODE, **k)


def learn(arm, step, steps, seeds, papers=32, colours=16, budget=3000):
    clock = time.process_time()
    shop, net, reader = Shop("bleed", seeds), build(arm, seeds, budget), Reader(seeds)
    gp, gc = ([generator(s, w) for s in seeds] for w in ("papers", "colours"))
    both = Adam({**net.p, **reader.p}, step, steps)
    for _ in range(steps):
        s = draw_papers(gp, papers)
        code = reader.forward(strips(shop, gc, s))
        x = draw_colours(gc, papers, colours)
        off = net.forward(code, x) - shop.ink(s, x)
        g, by_code = net.backward(2 * off / (papers * colours * 3))
        if by_code is None:
            by_code = slope_of_input(net, net.first_slope, arm)
        both.move({**g, **reader.backward(by_code)})
    exam, given = asked(shop, "exam")
    row = dict(arm=arm, step=step, steps=steps, seeds=list(seeds), width=net.width, weights=net.count(), reader=sum(v[0].size for v in reader.p.values()),
               error=[round(float(v), 6) for v in exam.score(lambda s, x: net.forward(reader.forward(given), x))])
    row["seconds"] = round(time.process_time() - clock, 2)
    return row


def asked(shop, purpose, papers=100):
    """new papers, a strip for each, and 64 other colours to be scored"""
    exam = Exam(shop, purpose, papers)
    offset = {"exam": 50000, "stop": 60000}[purpose]
    return exam, strips(shop, [generator(offset + s, "strip") for s in shop.seeds], exam.s)


def average_net(seeds, steps=1500, step=0.015):
    """one ordinary net for all papers: it learns the average paper"""
    shop, net = Shop("bleed", seeds), Net("plain", 11, 0, seeds)
    gp, gc = ([generator(s, w) for s in seeds] for w in ("papers", "colours"))
    adam = Adam(net.p, step, steps)
    for _ in range(steps):
        s, x = draw_papers(gp, 32), draw_colours(gc, 32, 16)
        adam.move(net.backward(2 * (net.forward(s, x) - shop.ink(s, x)) / (32 * 16 * 3))[0])
    return net.p


def alone(shop, purpose, start, step, looks):
    """a net of its own (11-11) for each paper, trained on its strip; the error at each look, for each shop"""
    exam, given = asked(shop, purpose)
    out = []
    for r, seed in enumerate(shop.seeds):
        P = exam.s.shape[1]
        net = Net("plain", 11, 0, [70000 + 1000 * seed + i for i in range(P)])
        if start is not None:
            net.p = {k: np.repeat(v[r:r + 1], P, 0) for k, v in start.items()}
        flat = Adam(net.p, step, 10 ** 9)
        flat.rate = lambda: step
        x, y, errors = given[r][:, None, :, :3], given[r][:, None, :, 3:], []
        for t in range(1, looks[-1] + 1):
            flat.move(net.backward(2 * (net.forward(None, x) - y) / (PATCHES * 3))[0])
            if t in looks:
                guess = net.forward(None, exam.x[r][:, None])[:, 0]
                errors.append(float(((guess - exam.y[r]) ** 2).mean() / exam.ignoring[r]))
        out.append(errors)
    return np.array(out)


def ridge(shop, purpose, degree, pull, curve=False, patches=PATCHES):
    exam, given = asked(shop, purpose)
    out = []
    for r in range(len(shop.seeds)):
        bend = lambda z: np.stack([np.prod(z[:, list(c)], 1) for d in range(degree + 1) for c in combinations_with_replacement(range(3), d)], 1)
        total = 0
        for p in range(exam.s.shape[1]):
            x, y = given[r, p, :patches, :3].astype(float), given[r, p, :patches, 3:].astype(float)
            q, truth = exam.x[r, p].astype(float), exam.y[r, p]
            if curve:
                y = np.tanh(x @ shop.table(exam.s[:, p:p + 1])[r, 0])          # full precision
                guess = np.tanh(q @ np.linalg.lstsq(x, np.arctanh(y), rcond=None)[0])
            else:
                A = bend(x)
                guess = bend(q) @ np.linalg.solve(A.T @ A + pull * np.eye(A.shape[1]), A.T @ y)
            total += ((guess - truth) ** 2).mean()
        out.append(float(total / exam.s.shape[1] / exam.ignoring[r]))
    return out


if __name__ == "__main__":
    what, five, three = sys.argv[1], list(range(5)), [200, 201, 202]
    mean = lambda v: sum(v) / len(v)
    if what == "settings":
        tried = [json.loads(line) for line in open("runs/strip_settings.jsonl")] if os.path.exists("runs/strip_settings.jsonl") else []
        for arm in ARMS:
            for step in (0.015, 0.04):
                if any((r["arm"], r["step"]) == (arm, step) for r in tried):
                    continue
                row = learn(arm, step, 1500, three)
                save("strip_settings", row)
                print(json.dumps(row), flush=True)
    if what == "final":
        rows = [json.loads(line) for line in open("runs/strip_settings.jsonl")]
        for arm in ARMS:
            step = min((r for r in rows if r["arm"] == arm), key=lambda r: mean(r["error"]))["step"]
            row = learn(arm, step, 3000, five)
            save("strip_final", row)
            print(json.dumps(row), flush=True)
    if what == "rivals":
        looks, old, new = [10, 30, 100, 300, 1000], Shop("bleed", three), Shop("bleed", five)
        for name, make in (("fresh", lambda seeds: None), ("average", average_net)):
            tried, start = {}, make(three)
            for step in (0.003, 0.01, 0.03):
                for look, e in zip(looks, alone(old, "stop", start, step, looks).mean(0)):
                    tried[step, look] = float(e)
            step, look = min(tried, key=tried.get)
            row = dict(name=name, step=step, steps=look, error=alone(new, "exam", make(five), step, [look])[:, 0].tolist(),
                       tried=[[*k, v] for k, v in tried.items()])
            save("strip_rivals", row)
            print(json.dumps(row), flush=True)
        tried = {(d, pull): mean(ridge(old, "stop", d, pull)) for d in (1, 2, 3) for pull in (0.001, 0.01, 0.1, 1.0)}
        d, pull = min(tried, key=tried.get)
        for row in (dict(name="ridge", degree=d, pull=pull, error=ridge(new, "exam", d, pull), tried=[[*k, v] for k, v in tried.items()]),
                    dict(name="curve known, 3 patches", error=ridge(new, "exam", 1, 0, True, 3))):
            save("strip_rivals", row)
            print(json.dumps(row), flush=True)
