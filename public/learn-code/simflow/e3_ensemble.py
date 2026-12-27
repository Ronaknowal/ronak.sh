"""E3: a Nengo-style ensemble computing x^2 (our NumPy stand-in, nef.py), seeds 1101-1110.
python e3_ensemble.py <cells>   runs one ensemble size over the ten seeds and writes e3_<cells>.json."""
import json, sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from nef import ensemble, rates, decoders, spike_counts

t0 = time.process_time()
f = lambda x: x ** 2
xt = np.linspace(-1, 1, 41)                 # test points, each held 2.2 s, first 0.2 s dropped
xr = np.linspace(-1, 1, 200)                # points at which the tick-stamped code's rates are measured
n = int(sys.argv[1])
seeds = list(range(1101, 1111)) if len(sys.argv) < 3 else [int(s) for s in sys.argv[2:]]
rm = lambda r, w: float(np.sqrt(np.mean((r @ w - f(xt)) ** 2)))
out = []
for seed in seeds:
    g, b, e = ensemble(n, seed)
    w, _, _ = decoders(g, b, e, f)
    J = g[None, :] * e[None, :] * xt[:, None] + b[None, :]
    res = {"seed": seed, "cells": n, "rate read-out": rm(rates(J), w)}
    curves, spiking = {}, {}
    for name, arm, dt in [("inside 1 ms", "inside", 1e-3), ("tick 1 ms", "tick", 1e-3), ("tick 0.1 ms", "tick", 1e-4)]:
        r = spike_counts(J, dt, 2.2, arm)
        res[name] = rm(r, w)
        spiking[name] = r
        curves[name] = (r @ w).tolist()
    # the repaired weights: solved on the rates the tick-stamped code really gives at 200 points
    A = spike_counts(g[None, :] * e[None, :] * xr[:, None] + b[None, :], 1e-3, 2.2, "tick")
    sigma = 0.1 * A.max()
    G = A.T @ A
    G[np.diag_indices_from(G)] += len(xr) * sigma ** 2
    w_rep = np.linalg.solve(G, A.T @ f(xr))
    r_tick = spiking["tick 1 ms"]
    res["tick 1 ms, repaired weights"] = rm(r_tick, w_rep)
    curves["tick 1 ms, repaired weights"] = (r_tick @ w_rep).tolist()
    curves["rate read-out"] = (rates(J) @ w).tolist()
    res["curves"] = curves
    out.append(res)
    print(f"{n} cells, seed {seed}: " + ", ".join(f"{k} {v:.4f}" for k, v in res.items() if isinstance(v, float))
          + f"  (processor s {time.process_time() - t0:.0f})")
    sys.stdout.flush()
json.dump({"x": xt.tolist(), "average_guess": float(np.sqrt(np.mean((f(xt) - f(xt).mean()) ** 2))), "runs": out},
          open(f"e3_{n}.json", "w"), indent=0)
print("processor s", round(time.process_time() - t0, 1))
