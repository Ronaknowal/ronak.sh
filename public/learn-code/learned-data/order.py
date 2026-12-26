"""One slip at a time: does the order matter? Each slip carries a mark, how restless the hen was.

python order.py practice | final
"""
import json, sys, time
from henhouse import *

N = 60
ORDERS = {                                   # which slips may be drawn, weight by mark, teacher's sharpness
    "random": ("all", False, 0), "calm first, set grows": ("grow", False, 0), "random set grows": ("grow at random", False, 0),
    "end with the calm": ("shrink", False, 0), "random, weight by mark": ("all", True, 0), "both": ("shrink", True, 0),
    "teacher, gentle": ("teacher", False, 10), "teacher, sharp": ("teacher", False, 50)}
SETTINGS = [(a, d) for a in (0.7, 1.2, 1.6, 1.9) for d in (0, 0.003, 0.01, 0.03)]
SPREADS = (0.05, 0.1, 0.15, 0.2, 0.3, 0.5)


def flock(seed, flocks):
    rng = np.random.default_rng(seed); x, m = hens(rng, (flocks, N))
    s = np.exp(rng.uniform(np.log(0.05), np.log(0.8), m.shape)); y = m + s * rng.normal(size=m.shape)
    cx, cm = hens(rng, (flocks, 12)); return x, y, s, cx, cm + rng.normal(0, NOISE, cm.shape)


def by_mark(s, c): return 1 / (s ** 2 + c ** 2)


def walk(x, y, s, cx, cy, order, steps, rate, fall, c, seed):
    """Returns the end of the walk, and the mean of its second half."""
    mode, weigh, sharp = ORDERS[order]; rng = np.random.default_rng(seed); R = len(y); i = np.arange(R)
    calm = np.argsort(s, 1); mixed = np.argsort(rng.random((R, N)), 1); w = by_mark(s, c); w = w / w.mean(1, keepdims=True)
    rule = np.zeros((R, 9)); rule[:, 8] = 2.2; total = 0; count = 0; q = np.zeros((R, 3)); used = np.zeros((2, 3))
    for k in range(steps):
        u = rng.random(R)
        if mode == "teacher":                # three heaps: calm, middle, restless; one draw in ten is free
            p = np.exp(sharp * (q - q.max(1, keepdims=True))); p = 0.9 * p / p.sum(1, keepdims=True) + 0.1 / 3
            h = (rng.random(R)[:, None] > p.cumsum(1)).sum(1).clip(0, 2); o = calm[i, h * 20 + (u * 20).astype(int)]; used[int(k >= steps / 2)] += np.bincount(h, minlength=3)
        elif mode == "shrink": o = calm[i, (u * N * max(0.2, 1 - 0.8 * k / steps)).astype(int)]
        elif mode == "grow": o = calm[i, (u * N * min(1, 0.2 + 1.6 * k / steps)).astype(int)]
        elif mode == "grow at random": o = mixed[i, (u * N * min(1, 0.2 + 1.6 * k / steps)).astype(int)]
        else: o = (u * N).astype(int)
        xk = x[i, o]; e = y[i, o] - (xk * rule).sum(1); a = rate / (1 + fall * k) * (w[i, o] if weigh else 1.0)
        new = rule + (np.minimum(a, 1.9) * e / (xk * xk).sum(1))[:, None] * xk      # 2 is where a step stops shrinking the miss
        if mode == "teacher":
            old = says(rule, cx, cy); q[i, h] += 0.1 * ((old - says(new, cx, cy)) / (old + 1e-9) - q[i, h])
        rule = new
        if k >= steps // 2: total = total + rule; count += 1
    return rule, total / count, used / np.maximum(used.sum(1, keepdims=True), 1)


if __name__ == "__main__":
    if sys.argv[1] == "practice":
        d = flock(521, 300); x, y, s, cx, cy = d; before = {}
        g = {c: miss(fit(x, y, by_mark(s, c))).mean() for c in SPREADS}; print("exact fit: equal %.1f, by mark" % miss(fit(x, y)).mean(), {k: round(v, 1) for k, v in g.items()}); before["c"] = c = min(g, key=g.get)
        for steps in (300, 1800):
            for o in ORDERS:
                z = {a: walk(*d, o, steps, *a, c, 7) for a in SETTINGS}
                for j, part in enumerate(("end", "averaged")):
                    m = {a: miss(v[j]).mean() for a, v in z.items()}; b = min(m, key=m.get); before[f"{o} {steps} {part}"] = b
                    print(steps, "%-24s %-8s best %s %.0f |" % (o, part, b, m[b]), " ".join("%.0f" % v for v in m.values())); sys.stdout.flush()
        json.dump(before, open("settings-order.json", "w"), indent=1)
    else:
        before = json.load(open("settings-order.json")); d = flock(607, 1000); x, y, s, cx, cy = d; c = before["c"]; r = {"exact fit, equal": miss(fit(x, y)), "exact fit, weight by mark": miss(fit(x, y, by_mark(s, c)))}; res = {"heaps": {}}
        for steps in (300, 1800):
            for o in ORDERS:
                for j, part in enumerate(("end", "averaged")):
                    z = walk(*d, o, steps, *before[f"{o} {steps} {part}"], c, 608); r[f"{o} {steps} {part}"] = miss(z[j])
                    if "teacher" in o: res["heaps"][f"{o} {steps} {part}"] = z[2].tolist()
        res["mean"] = {k: float(v.mean()) for k, v in r.items()}; res["gaps"] = {}
        for steps in (300, 1800):
            for part in ("end", "averaged"):
                for a, b in (("calm first, set grows", "random"), ("random set grows", "random"), ("calm first, set grows", "random set grows"), ("end with the calm", "random"), ("end with the calm", "teacher, gentle"), ("end with the calm", "teacher, sharp"), ("end with the calm", "random, weight by mark"), ("random, weight by mark", "random")):
                    res["gaps"][f"{steps} {part}: {a} minus {b}"] = gap(r[f"{a} {steps} {part}"], r[f"{b} {steps} {part}"])
        for k, v in res["mean"].items(): print("%-46s %.1f" % (k, v))
        for k, v in res["gaps"].items(): print("   %-80s %+.1f ± %.1f" % (k, *v))
        for k, v in res["heaps"].items(): print(k, np.round(v, 2).tolist())
        json.dump(res, open("results-order.json", "w"), indent=1); json.dump({k: np.round(v, 2).tolist() for k, v in r.items()}, open("scores-order.json", "w"))
    print("processor seconds %.0f" % time.process_time(), file=sys.stderr)
