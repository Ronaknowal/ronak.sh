"""Which slips count? Equal weights, simple rules and sixty learned weights.

python weights.py practice   prints the score along every list (seed 501)
python weights.py final      new flocks (seeds 601 to 604), writes results-weights.json
"""
import json, sys, time
from henhouse import *

STOPS = (0, 2, 4, 6, 8, 10, 13, 16, 20, 30)
COUNTS = (1.0, 3.0, 6.0, 12.0)                 # how often a checked hen counts
WIDE = np.geomspace(0.3, 300, 20)
SENSIBLE = np.geomspace(1, 30, 10)
DROPS = np.linspace(0, 0.72, 10)
ONLY = np.geomspace(0.0003, 0.3, 20)           # ridge for "checked hens only"


def learned(x, y, judge, stops, rate=0.1):
    """One weight per slip, learned through the solved fit.

    judge(step) returns the checked hens that may speak at this step.
    The weights are exp(a), brought to mean 1; a moves by Adam.
    """
    a, m, v, out = np.zeros(y.shape), 0, 0, {0: np.ones(y.shape)}
    n = y.shape[1]
    for step in range(1, max(stops) + 1):
        cx, cy = judge(step)
        w = np.exp(a); w *= n / w.sum(1, keepdims=True)
        A = (x * w[..., None]).swapaxes(1, 2) @ x + RIDGE * n * PULL
        rule = np.linalg.solve(A, (x * (w * y)[..., None]).sum(1)[..., None])[..., 0]
        gv = 2 * (cx * ((cx @ rule[..., None])[..., 0] - cy)[..., None]).mean(1)
        back = np.linalg.solve(A, gv[..., None])[..., 0]
        g = (x @ back[..., None])[..., 0] * (y - (x @ rule[..., None])[..., 0])
        g = w * (g - (w * g).sum(1, keepdims=True) / n)
        m = 0.9 * m + 0.1 * g; v = 0.99 * v + 0.01 * g * g
        a = a - rate * (m / (1 - 0.9 ** step)) / (np.sqrt(v / (1 - 0.99 ** step)) + 1e-8)
        if step in stops:
            w = np.exp(a); out[step] = w * n / w.sum(1, keepdims=True)
    return out


def drop(x, y, share):
    """Drop the slips with the largest miss, refit, eight rounds."""
    keep = max(round(y.shape[1] * (1 - share)), 6)
    rule = fit(x, y)
    for _ in range(8):
        r = abs(y - (x @ rule[..., None])[..., 0])
        w = (r <= np.sort(r, 1)[:, keep - 1:keep]).astype(float)
        rule = fit(x, y, w)
    return w


def by_folds(make, cx, cy, lists=1, folds=4):
    """Let the checked hens choose. make(cx, cy) returns one rule for each setting.

    With several lists of equal length, the choice is made in each list alone.
    """
    c, held = cy.shape[1], 0
    for j in range(folds):
        h = np.arange(c) % folds == j
        held = held + np.array([says(t, cx[:, h], cy[:, h]) for t in make(cx[:, ~h], cy[:, ~h])])
    rules, i, out = np.array(make(cx, cy)), np.arange(held.shape[1]), []
    for held_l, rules_l in zip(np.split(held, lists), np.split(rules, lists)):
        k = held_l.argmin(0); out.append((rules_l[k, i], k))
    return out if lists > 1 else out[0]


def walk(x, y, cx, cy, how, rate, stops, heap=10, seed=1):
    """Step by step with heaps of ten slips, after Ren and colleagues (2018)."""
    rng = np.random.default_rng(seed); flocks = len(y); i = np.arange(flocks)[:, None]
    rule = np.zeros((flocks, 9)); rule[:, 8] = 2.2; out = {}; last = max(stops)
    for step in range(1, last + 1):
        k = rng.integers(0, y.shape[1], (flocks, heap)); xk = x[i, k]
        g = xk * ((xk @ rule[..., None])[..., 0] - y[i, k])[..., None]
        if how == "learned":
            gv = (cx * ((cx @ rule[..., None])[..., 0] - cy)[..., None]).mean(1)
            w = np.maximum((g @ gv[..., None])[..., 0], 0)
        elif how == "random":
            w = np.maximum(rng.normal(size=(flocks, heap)), 0)
        else:
            w = np.ones((flocks, heap))
        w = w / np.maximum(w.sum(1, keepdims=True), 1e-12)
        rule = rule - rate * (1 - 0.9 * step / last) * (w[..., None] * g).sum(1)
        if step in stops: out[step] = rule.copy()
    return out


def fixed(x, y, cx, cy):
    """Mean score of every setting when it is the same for all flocks."""
    one = np.ones(y.shape); hold = lambda s: (cx, cy); L = learned(x, y, hold, STOPS)
    D = {p: drop(x, y, p) for p in DROPS}
    return {
        "one weight": {v: miss(together(x, y, one, cx, cy, v)).mean() for v in WIDE},
        "drop": {(p, v): miss(together(x, y, D[p], cx, cy, v)).mean() for p in DROPS for v in COUNTS},
        "learned": {(s, v): miss(together(x, y, L[s], cx, cy, v)).mean() for s in STOPS for v in COUNTS},
    }


def arms(x, y, bad, cx, cy, before, extra=True):
    """Every row of the table: miss in grams for each flock."""
    one = np.ones(y.shape); hold = lambda s: (cx, cy); r = {}; pick = {}
    equal = fit(x, y); r["equal, checked hens not used"] = miss(equal)
    r["both, a checked hen counts once"] = miss(together(x, y, one, cx, cy, 1))
    L = learned(x, y, hold, STOPS)
    if before:
        v = before["one weight"]; p, u = before["drop"]; s, c = before["learned"]
        r["before: one weight"] = miss(together(x, y, one, cx, cy, v))
        r["before: drop"] = miss(together(x, y, drop(x, y, p), cx, cy, u))
        r["before: learned"] = miss(together(x, y, L[s], cx, cy, c))
    t, k = by_folds(lambda a, b: [fit(a, b, ridge=l) for l in ONLY], cx, cy); r["checked hens only"] = miss(t)
    for name, V in (("wide", WIDE), ("sensible", SENSIBLE)):
        t, k = by_folds(lambda a, b: [together(x, y, one, a, b, v) for v in V], cx, cy)
        r[f"judge: one weight, {name} list"] = miss(t); pick[name] = np.bincount(k, minlength=len(V)).tolist()
    def rules(a, b):
        w = learned(x, y, lambda s: (a, b), STOPS)
        return [together(x, y, w[s], a, b, v) for v in (1, 6) for s in STOPS]
    for name, (t, k) in zip(("judge: learned", "judge: learned, checked count 6"), by_folds(rules, cx, cy, 2)):
        r[name] = miss(t); pick[name] = np.bincount(k, minlength=len(STOPS)).tolist()
    if extra:
        D = [drop(x, y, p) for p in DROPS]
        for name, (t, k) in zip(("judge: drop", "judge: drop, checked count 6"), by_folds(lambda a, b: [together(x, y, w, a, b, v) for v in (1, 6) for w in D], cx, cy, 2)):
            r[name] = miss(t)
        p = (cx @ equal[..., None])[..., 0]; t = equal.copy(); t[:, 8] += (cy - p).mean(1); r["judge: offset"] = miss(t)
        q = p - p.mean(1, keepdims=True); s = (q * cy).sum(1) / (q * q).sum(1)
        t = equal * s[:, None]; t[:, 8] += cy.mean(1) - s * p.mean(1); r["judge: offset and slope"] = miss(t)
        r["limit: only the right slips, and checked"] = miss(together(x, y, 1.0 - bad + 1e-9, cx, cy, 1))
    return r, pick, L


def new_judge(seed, flocks):
    """The same judge asked again and again, against a new one at every step."""
    rng = np.random.default_rng(seed); x, y, bad, cx, cy = slips(rng, flocks, 60, 0.4, 400)
    px, pm = hens(rng, (flocks, 1800)); py = pm + rng.normal(0, NOISE, pm.shape); stops = (0, 2, 5, 10, 20, 30, 40, 60, 100, 150); out = {}
    for name, judge in (("same 12", lambda s: (cx[:, :12], cy[:, :12])), ("same 48", lambda s: (cx[:, :48], cy[:, :48])),
                        ("same 400", lambda s: (cx, cy)), ("12 new each step", lambda s: (px[:, 12 * s - 12:12 * s], py[:, 12 * s - 12:12 * s]))):
        L = learned(x, y, judge, stops); a, b = judge(1); rows = []
        for s in stops:
            t = fit(x, y, L[s]); d = miss(t)
            rows.append(dict(step=s, true=d.mean(), half=1.96 * d.std() / flocks ** .5,
                             says=1000 * max(says(t, a, b).mean() - NOISE ** 2, 0) ** .5, right=L[s][~bad].mean(), wrong=L[s][bad].mean()))
        out[name] = rows
    return out


FLOCKS = (("two causes", 0.4), ("two causes", 0.6), ("basket only", 0.4), ("two causes", 0.2), ("two causes", 0.0))
if __name__ == "__main__":
    if sys.argv[1] == "practice":
        before = {}
        for kind, q in FLOCKS:
            x, y, bad, cx, cy = slips(np.random.default_rng(501), 900, 60, q, 12, kind); f = fixed(x, y, cx, cy)
            print("\n", kind, q)
            for a, s in f.items():
                b = min(s, key=s.get); print("  %-11s best %s: %.1f |" % (a, np.round(b, 2), s[b]), " ".join("%.0f" % z for z in s.values()))
            before[f"{kind} {q}"] = {a: (min(s, key=s.get) if a != "one weight" else float(min(s, key=s.get))) for a, s in f.items()}
        for c in (6, 24, 48):
            x, y, bad, cx, cy = slips(np.random.default_rng(502), 500, 60, 0.4, c); f = fixed(x, y, cx, cy)
            print("checked", c, {a: (np.round(min(s, key=s.get), 2).tolist(), round(min(s.values()))) for a, s in f.items()})
        x, y, bad, cx, cy = slips(np.random.default_rng(503), 300, 60, 0.4, 12); before["walk"] = {}
        for how in ("equal", "random", "learned"):
            g = {(r, u): miss(walk(x, y, cx, cy, how, r, (u,))[u]).mean() for r in (.1, .2, .4, .8) for u in (300, 1000, 2000)}
            b = min(g, key=g.get); before["walk"][how] = b; print("step by step,", how, "best", b, {k: round(v) for k, v in g.items()})
        json.dump(before, open("settings-weights.json", "w"), indent=1, default=lambda o: float(o) if np.isscalar(o) else list(o))
    else:
        before = json.load(open("settings-weights.json")); res = {}; raw = {}
        for n, (kind, q) in enumerate(FLOCKS):
            key = f"{kind} {q}"; x, y, bad, cx, cy = slips(np.random.default_rng(601 + 10 * n), 1000, 60, q, 12, kind)
            r, pick, L = arms(x, y, bad, cx, cy, before[key]); res[key] = {"mean": {k: v.mean() for k, v in r.items()}, "chosen": pick}
            D = lambda a, b: res[key]["gaps"].__setitem__(f"{a} minus {b}", gap(r[a], r[b])); res[key]["gaps"] = {}
            for a in ("equal, checked hens not used", "both, a checked hen counts once", "before: one weight", "before: drop", "checked hens only"): D("before: learned", a)
            for a in ("judge: one weight, wide list", "judge: one weight, sensible list", "judge: learned, checked count 6", "judge: drop", "judge: offset", "judge: offset and slope", "both, a checked hen counts once"): D("judge: learned", a)
            D("judge: learned, checked count 6", "judge: one weight, sensible list")
            if n == 0:
                on = {s: miss(together(x, y, L[s], cx, cy, 1)) for s in STOPS}; b = before[key]["learned"][0]
                res["learning on"] = {s: v.mean() for s, v in on.items()}; res["30 steps minus chosen"] = gap(on[30], on[int(b)])
                for how in ("equal", "random", "learned"):
                    a, u = before["walk"][how]; r["walk: " + how] = miss(walk(x, y, cx, cy, how, a, (int(u),))[int(u)]); res[key]["mean"]["walk: " + how] = r["walk: " + how].mean()
                for a, b in (("equal", "learned"), ("random", "learned")): res[key]["gaps"][f"walk {a} minus {b}"] = gap(r["walk: " + a], r["walk: " + b])
            raw[key] = {k: np.round(v, 2).tolist() for k, v in r.items()}
            print("\n", key); [print("  %-42s %.1f" % z) for z in res[key]["mean"].items()]; [print("     %-80s %+.1f ± %.1f" % (a, *g)) for a, g in res[key]["gaps"].items()]; sys.stdout.flush()
        res["judge size"] = {}
        for c in (6, 24, 48):
            r, _, _ = arms(*slips(np.random.default_rng(602 + c), 500, 60, 0.4, c), None, False); res["judge size"][c] = {k: v.mean() for k, v in r.items()}; print("checked", c, {k: round(v.mean()) for k, v in r.items()})
        res["new judge"] = new_judge(604, 500)
        for k, rows in res["new judge"].items(): print(k, " ".join("%d:%.0f/%.0f" % (z["step"], z["true"], z["says"]) for z in rows), "right %.2f wrong %.2f" % (rows[-1]["right"], rows[-1]["wrong"]))
        json.dump(res, open("results-weights.json", "w"), indent=1); json.dump(raw, open("scores-weights.json", "w"))
    print("processor seconds %.0f" % time.process_time(), file=sys.stderr)
