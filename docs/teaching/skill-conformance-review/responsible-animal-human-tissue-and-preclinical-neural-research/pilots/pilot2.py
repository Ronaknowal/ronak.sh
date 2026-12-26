"""Pilot 2: reporting is not doing (f), and the raised bar as the plain middle. Pilot seeds 2000+."""
import sys, os, itertools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from lit import make_literature, read_all

ARMS = ["pool_published", "checklist_only", "random_same_size_as_checklist", "registered_only",
        "checklist_and_registered", "trim_fill_published", "drawer_opened"]
BARS = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5]


def run(delta, b, p_pub, f, reps, seed0):
    go = {a: 0 for a in ARMS}
    bar = {m: 0 for m in BARS}
    nonsig_pub = []
    for s in range(reps):
        rng = np.random.default_rng(seed0 + s)
        L = make_literature(rng, delta, b=b, p_pub=p_pub, f=f)
        out = read_all(rng, L)
        nonsig_pub.append(1 - L["sig"][L["pub"]].mean())
        for a in ARMS:
            o = out[a]
            go[a] += int(o is not None and o[1] > 0)
        o = out["pool_published"]
        for m in BARS:
            bar[m] += int(o[1] > m)
    return ({a: go[a] / reps for a in ARMS}, {m: bar[m] / reps for m in BARS},
            float(np.mean(nonsig_pub)))


reps = int(sys.argv[1]) if len(sys.argv) > 1 else 300
for b, p_pub, f in itertools.product([0.07, 0.16, 0.3], [0.1, 0.3], [0.0, 0.5]):
    g0, bar0, ns0 = run(0.0, b, p_pub, f, reps, 2000)
    g3, bar3, ns3 = run(0.3, b, p_pub, f, reps, 2000)
    print(f"\n=== b={b} p_pub={p_pub} f={f}   published non-significant share: null {ns0:.2f}, real {ns3:.2f}")
    print("    arm                               false-go   true-go")
    for a in ARMS:
        print(f"    {a:32s}   {g0[a]:.3f}      {g3[a]:.3f}")
    for m in BARS:
        print(f"    pool_published, bar lower>{m:.1f}          {bar0[m]:.3f}      {bar3[m]:.3f}")
