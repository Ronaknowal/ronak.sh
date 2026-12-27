"""Pilot 2: CUBA stand-in. Mean rate across seeds and steps; time one run first."""
import sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from cuba import run, stats, wire

t0 = time.process_time()
seeds = [1, 2, 3]
dts = [0.1, 1.0, 0.5, 0.2, 0.05]
for dt in dts:
    for method in (["exact", "euler"] if dt in (0.1, 1.0) else ["exact"]):
        out = []
        for s in seeds:
            w = wire(s)
            t, i = run(s, dt, method=method, wiring=w)
            out.append(stats(t, i))
        r = np.array(out)
        print(f"dt {dt:4.2f} {method:5s}: rates {np.round(r[:,0],3)} Hz, CV {np.round(r[:,1],3)}, cpu {time.process_time()-t0:.0f}s")
        sys.stdout.flush()
