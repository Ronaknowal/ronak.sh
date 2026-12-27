"""Pilot 1: one benchmark cell, constant current. Rate error against the exact formula, per arm and step.
Development currents only (seen); the finals use a fresh current grid."""
import sys, time, json
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from simlib import simulate, exact_rate

t0 = time.process_time()
I = 0.5 + np.geomspace(0.005, 2.5, 120)          # uA/cm^2, rates about 4 to 150 Hz
r_true = exact_rate(I)
print(f"exact rates {r_true.min():.2f} to {r_true.max():.2f} Hz")
arms = ["euler-grid", "exact-grid", "rk4-grid", "euler-interp", "exact-sub"]
dts = [0.01, 0.025, 0.05, 0.1, 0.2, 0.5, 1.0]
res = {}
for arm in arms:
    for dt in dts:
        r, n = simulate(arm, I, dt, 6000.0)
        rel = (r - r_true) / r_true
        res[(arm, dt)] = r
        print(f"{arm:13s} dt {dt:5.3f}: median |err| {100*np.median(np.abs(rel)):7.3f}%  mean {100*rel.mean():+8.3f}%  "
              f"max |err| {100*np.abs(rel).max():7.3f}%  min spikes {n.min()}")
    sys.stdout.flush()

# the halving check: estimate the error at dt from r(dt) - r(dt/2), first order => err(dt) ~ 2 (r(dt) - r(dt/2))
print("\nhalving check (estimate 2*(r(dt)-r(dt/2)) against true error r(dt)-exact)")
for arm in ["euler-grid", "exact-grid"]:
    for dt, dth in [(0.1, 0.05), (1.0, 0.5), (0.05, 0.025), (0.2, 0.1)]:
        true = res[(arm, dt)] - r_true
        est = 2 * (res[(arm, dt)] - res[(arm, dth)])
        ratio = est / true
        low = np.mean(np.abs(est) < 0.5 * np.abs(true))
        wrongsign = np.mean(np.sign(est) != np.sign(true))
        print(f"{arm:11s} dt {dt}: est/true median {np.median(ratio):.2f}, share est < half of true {low:.2f}, "
              f"share wrong sign {wrongsign:.2f}, true err range {true.min():.3f}..{true.max():.3f} Hz")
np.savez("pilot1.npz", I=I, r_true=r_true, **{f"{a}|{d}": v for (a, d), v in res.items()})
print("cpu s", round(time.process_time() - t0, 1))
