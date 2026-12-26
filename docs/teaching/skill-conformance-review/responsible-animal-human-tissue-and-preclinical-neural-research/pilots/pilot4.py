"""Pilot 4 (after the design review): the reader that adjusts by the published bias, the share
0.10 that randomise and blind, and a publishing chance whose drawer is near Sena's one in seven.
Pilot seeds 6000-6499 only."""
import sys, os
sys.path.insert(0, sys.argv[1])
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from literature import make_record, read_record, READERS

for q in (0.25, 0.10):
    for b, p in [(0.0, 0.1), (0.07, 0.1), (0.16, 0.1), (0.3, 0.1), (0.16, 0.8), (0.3, 0.8), (0.16, 0.6), (0.16, 0.9)]:
        res = {}
        for eff in (0.0, 0.3):
            go = {a: 0 for a in READERS}; drawer_st = []; drawer_an = []; npub = []
            for s in range(500):
                rng = np.random.default_rng(6000 + s)
                R = make_record(rng, eff, share_designed=q, bias=b, dull_published=p)
                o = read_record(rng, R, eff)
                drawer_st.append(1 - R["pub"].mean())
                drawer_an.append(R["n"][~R["pub"]].sum() / R["n"].sum())
                npub.append(R["pub"].sum())
                for a in READERS:
                    go[a] += int(o[a] is not None and o[a][1] > 0)
                lo = o["pool_published"][1]
                go.setdefault("bar20", 0); go["bar20"] += int(lo > 0.2)
            res[eff] = (go, np.mean(drawer_st), np.mean(drawer_an), np.median(npub))
        g0, ds0, da0, n0 = res[0.0]; g3, ds3, da3, n3 = res[0.3]
        print(f"\n== q={q} b={b} p={p}  drawer studies {ds0:.3f}/{ds3:.3f} animals {da0:.3f}/{da3:.3f} median published {n0:.0f}/{n3:.0f}")
        for a in READERS + ["bar20"]:
            print(f"   {a:32s} {g0[a]/500:.3f}  {g3[a]/500:.3f}")
