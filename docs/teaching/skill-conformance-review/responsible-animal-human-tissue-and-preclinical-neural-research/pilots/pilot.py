"""Pilot on seeds 1-400 per cell (pilot seeds only; finals will use other seeds)."""
import sys, itertools
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from lit import make_literature, read_all, limit_unbiased

ARMS = ["pool_published", "largest_study", "checklist_only", "random_same_size_as_checklist",
        "registered_only", "random_same_size_as_registered", "checklist_and_registered",
        "pet_published", "trim_fill_published", "drawer_opened", "zero", "limit"]


def cell(delta, b, p_pub, reps, seed0):
    est = {a: [] for a in ARMS}
    go = {a: [] for a in ARMS}
    none = {a: 0 for a in ARMS}
    drawer_animals = []
    for s in range(reps):
        rng = np.random.default_rng(seed0 + s)
        L = make_literature(rng, delta, b=b, p_pub=p_pub)
        out = read_all(rng, L)
        out["limit"] = limit_unbiased(rng, delta, L)
        drawer_animals.append(float(np.sum(2 * L["n"][~L["pub"]]) / np.sum(2 * L["n"])))
        for a in ARMS:
            o = out[a]
            if o is None:
                none[a] += 1
                go[a].append(0)
                continue
            est[a].append(o[0])
            go[a].append(1 if o[1] > 0 else 0)
    return est, go, none, np.mean(drawer_animals)


reps = int(sys.argv[1]) if len(sys.argv) > 1 else 300
for b, p_pub in itertools.product([0.07, 0.16, 0.3], [0.1, 0.3, 1.0]):
    print(f"\n=== b={b}  p_pub={p_pub}")
    for delta in [0.0, 0.3]:
        est, go, none, dr = cell(delta, b, p_pub, reps, 1000)
        print(f"  delta={delta}  share of animals in drawer {dr:.2f}")
        for a in ARMS:
            e = np.array(est[a])
            err = np.median(np.abs(e - delta)) if len(e) else np.nan
            print(f"    {a:32s} mean est {np.mean(e) if len(e) else np.nan:+.3f}  "
                  f"med|err| {err:.3f}  go {np.mean(go[a]):.3f}  none {none[a]}")
