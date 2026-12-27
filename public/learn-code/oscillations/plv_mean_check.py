"""Expected PLV of 30 spike phases at the locking the field reads (section 9, line 12b).
The read locking is the full-count base PPC of f3_confounds.py (median over runs): .0175 at field noise rms 4,
.032 at rms 1. Phases are drawn from a von Mises distribution whose mean resultant length is the square root
of that PPC. Prints the mean PLV over many sets of 30, its root mean square, and the formula
sqrt(L^2 + (1 - L^2)/30), which is the root mean square, not the mean.
Run from this folder:  python -B plv_mean_check.py   (about 5 seconds)"""
import numpy as np
from scipy.optimize import brentq
from scipy.special import i0e, i1e

rng = np.random.default_rng(20261227)
N_SPIKES, N_SETS = 30, 400_000
for noise, L2 in (("4", 0.0175), ("1", 0.032)):
    L = np.sqrt(L2)
    kappa = brentq(lambda k: i1e(k) / i0e(k) - L, 1e-6, 50)   # von Mises concentration with mean resultant L
    plv = np.abs(np.exp(1j * rng.vonmises(0, kappa, size=(N_SETS, N_SPIKES))).mean(axis=1))
    print(f"field noise rms {noise}: read locking L^2 = {L2}; mean PLV of {N_SPIKES} phases {plv.mean():.4f}; "
          f"root mean square {np.sqrt((plv ** 2).mean()):.4f}; formula {np.sqrt(L2 + (1 - L2) / N_SPIKES):.4f}")
