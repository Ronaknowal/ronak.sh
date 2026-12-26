"""Pilot 3: fix the bar by the rule on pilot seeds 3000-4999 at the anchored cell
(b = 0.16, dull-result publishing chance 0.1, no empty ticks), then look at b = 0 and a
near-total drawer (0.02). Pilot seeds only; no number here is a final."""
import sys, os, itertools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from lit import make_literature, read_all

ARMS = ["pool_published", "checklist_only", "random_same_size_as_checklist", "registered_only",
        "random_same_size_as_registered", "checklist_and_registered", "trim_fill_published",
        "pet_published", "largest_study", "drawer_opened"]
BARS = [round(0.05 * i, 2) for i in range(11)]


def run(delta, b, p_pub, f, reps, seed0):
    go = {a: 0 for a in ARMS}
    bar = {m: 0 for m in BARS}
    npub, drawer = [], []
    for s in range(reps):
        rng = np.random.default_rng(seed0 + s)
        L = make_literature(rng, delta, b=b, p_pub=p_pub, f=f)
        out = read_all(rng, L)
        npub.append(int(L["pub"].sum()))
        drawer.append(float(np.sum(L["n"][~L["pub"]]) / np.sum(L["n"])))
        for a in ARMS:
            o = out[a]
            go[a] += int(o is not None and o[1] > 0)
        o = out["pool_published"]
        for m in BARS:
            bar[m] += int(o[1] > m)
    return ({a: go[a] / reps for a in ARMS}, {m: bar[m] / reps for m in BARS},
            float(np.median(npub)), float(np.mean(drawer)))


# 1. the rule: smallest bar with false-go <= .05 at the anchored cell, pilot seeds 3000-4999
_, bar0, _, _ = run(0.0, 0.16, 0.1, 0.0, 2000, 3000)
print("bar curve, anchored cell, null:", {m: round(v, 4) for m, v in bar0.items()})
m_star = min(m for m in BARS if bar0[m] <= 0.05)
print("fixed bar:", m_star)

for b, p_pub, f in [(0.0, 0.1, 0.0), (0.0, 0.02, 0.0), (0.16, 0.02, 0.0), (0.3, 0.02, 0.0),
                    (0.0, 1.0, 0.0), (0.16, 0.1, 0.0), (0.3, 0.1, 0.0), (0.3, 0.1, 0.5)]:
    g0, b0, n0, d0 = run(0.0, b, p_pub, f, 500, 5000)
    g3, b3, n3, d3 = run(0.3, b, p_pub, f, 500, 5000)
    print(f"\n=== b={b} p_pub={p_pub} f={f}  median published {n0:.0f}/{n3:.0f}  drawer animals {d0:.2f}/{d3:.2f}")
    for a in ARMS:
        print(f"    {a:32s} false-go {g0[a]:.3f}  true-go {g3[a]:.3f}")
    print(f"    {'bar at ' + str(m_star):32s} false-go {b0[m_star]:.3f}  true-go {b3[m_star]:.3f}")
