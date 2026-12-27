"""Pilot 1b (from pilot1.npz, no new simulation): which convergence checks tell the truth?"""
import numpy as np
d = np.load("pilot1.npz")
rt = d["r_true"]
R = lambda a, dt: d[f"{a}|{dt}"]
dts = [0.01, 0.025, 0.05, 0.1, 0.2, 0.5, 1.0]
for arm in ["euler-grid", "exact-grid", "euler-interp"]:
    print(arm)
    for dt, dth in [(1.0, 0.5), (0.5, 0.2), (0.2, 0.1), (0.1, 0.05), (0.05, 0.025), (0.025, 0.01)]:
        true = R(arm, dt) - rt
        f = dt / dth
        est = (R(arm, dt) - R(arm, dth)) * f / (f - 1)       # first-order Richardson
        tenth = R(arm, dt) - R(arm, 0.01) if dt >= 0.1 else np.full_like(rt, np.nan)
        # how often does "the change on refining is below 0.5 %" pass while the true error exceeds 1 %?
        passed = np.abs(R(arm, dt) - R(arm, dth)) / rt < 0.005
        bad = np.abs(true) / rt > 0.01
        print(f"  dt {dt:5.3f} vs {dth}: mean true {np.mean(true):+.4f} Hz, mean est {np.mean(est):+.4f}; "
              f"max|true| {np.abs(true).max():.3f}, max|est| {np.abs(est).max():.3f}; "
              f"pass<0.5% yet err>1%: {np.sum(passed & bad)} of {np.sum(bad)} bad; "
              f"identical rates {np.mean(R(arm, dt) == R(arm, dth)):.2f}")
