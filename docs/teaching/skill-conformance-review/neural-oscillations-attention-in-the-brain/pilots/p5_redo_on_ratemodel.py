"""P5: P1 redone through the copied ratemodel.py (RK4, dt 0.1 ms), seeds 1-2, 20 s. Development only."""
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[5] / "public" / "learn-code" / "oscillations"))
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import engine as eng

t0 = time.process_time()
drives = [0.8, 0.95, 1.05, 1.2]
for d in drives:
    print("drive", d, eng.regime(d))
mus, sig, seeds = [], [], []
for d in drives:
    for s in [1, 2]:
        mus.append(d); sig.append(0.1); seeds.append(s)
t1 = time.process_time()
x = eng.run_sites(mus, sig, seeds, 20000.0)
t2 = time.process_time()
print(f"simulate {len(mus)} sites x 20 s: {t2 - t1:.1f} processor s")
for j, (d, s) in enumerate(zip(mus, seeds)):
    m = eng.measures(x[:, j])
    r, info = eng.ar2_rival(x[:, j], 100 + s)
    ma = eng.measures(r)
    print(f"drive {d} seed {s}: " + " ".join(f"{k} {v:.3f}" for k, v in m.items()) + f" | AR2 envCV {ma['env_cv']:.3f} share6 {ma['share6']:.4f} radius {info['pole_radius']:.4f}")
print(f"total {time.process_time() - t0:.1f} processor s")
