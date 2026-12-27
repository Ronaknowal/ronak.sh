"""Practice 4, device spread on an analog chip (the solution's numbers; run it after the final runs).
python practice_spread.py : each final network's weights rounded to 8 bits, then every weight multiplied by
(1 + sigma * eps), eps standard normal and fixed per chip, voltages in floating point as in an analog cell.
Five chips per world and sigma, worlds 3001-3010. Writes runs/practice-spread.json."""
import json, os, sys, time
import numpy as np
import snnlib as L, chiplib as C, plan as P

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
SIGMAS, CHIPS = [0.05, 0.1, 0.2, 0.4], 5
cfg = P.SPIKE
rows = []
for w in P.FINAL_WORLDS:
    te = L.make_world(w + 500, P.N_TEST); x, y = L.raster(te[0]), te[1]
    z = np.load(os.path.join(P.RUNS, f"net-{cfg['mode']}-tausyn{cfg['tau_syn']}-taum{cfg['tau_m']}-lr{cfg['lr']}-steps{P.STEPS}-world{w}.npz"))
    Wi, Wo = z["W_in"].astype(float), z["W_out"].astype(float)
    qi, si = C.quantize(Wi, 8); qo, so = C.quantize(Wo, 8)
    Ri, Ro = qi * si, qo * so
    base = C.accuracy(C.chip_forward(x, Ri, Ro)[0], y)
    r = dict(world=w, rounded=base, sigma={})
    rng = np.random.default_rng(w)
    for s in SIGMAS:
        r["sigma"][str(s)] = [C.accuracy(C.chip_forward(x, Ri * (1 + s * rng.standard_normal(Ri.shape)), Ro * (1 + s * rng.standard_normal(Ro.shape)))[0], y) for _ in range(CHIPS)]
    rows.append(r)
    print(w, f"{base:.4f}", {k: f"{np.mean(v):.4f}" for k, v in r["sigma"].items()}, flush=True)
base = np.array([r["rounded"] for r in rows])
print(f"8-bit weights, no spread: mean {base.mean():.4f}")
for s in SIGMAS:
    a = np.array([r["sigma"][str(s)] for r in rows])
    loss = base[:, None] - a
    print(f"sigma {s}: mean {a.mean():.4f}, mean loss {loss.mean():.4f}, chips at least 0.02 below their world's rounded network {int((loss >= 0.02).sum())} of {loss.size}")
json.dump(dict(rows=rows, cpu_s=time.process_time() - t0), open(os.path.join(P.RUNS, "practice-spread.json"), "w"), indent=1)
