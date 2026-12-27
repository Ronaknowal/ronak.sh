"""Pilot P6: two derivations checked numerically (seed 61).
(a) Adjusting for a noisy reading of a hidden cause leaves a share of the confound:
    bias / full confound = (1 - rel) / (1 - c^2 * rel), c = corr(z, hidden), rel = reliability.
(b) Hand rule for two unrelated slow series with time constants tau (bins):
    naive false-positive rate ~ 2 Phi(-1.96 sqrt(tanh(1/tau))) for equal tau."""
import numpy as np
from scipy import stats

rng = np.random.default_rng(61)
n = 200000
for c in [0.3, 0.6]:
    for rel in [0.2, 0.5, 0.8]:
        h = rng.standard_normal(n)
        z = c * h + np.sqrt(1 - c * c) * rng.standard_normal(n)
        y = 0.0 * z + 1.0 * h + rng.standard_normal(n)          # z has NO effect
        p = np.sqrt(rel) * h + np.sqrt(1 - rel) * rng.standard_normal(n)
        X = np.column_stack([np.ones(n), z, p])
        b = np.linalg.lstsq(X, y, rcond=None)[0][1]
        full = np.linalg.lstsq(X[:, :2], y, rcond=None)[0][1]
        print(f"c {c}, rel {rel}: coef on z adjusted {b:.3f}, unadjusted {full:.3f}, share left {b / full:.3f}, "
              f"formula {(1 - rel) / (1 - c * c * rel):.3f}")
for tau in [5, 20, 100]:
    print(f"tau {tau}: hand rule {2 * stats.norm.cdf(-1.96 * np.sqrt(np.tanh(1 / tau))):.3f}")
