"""Runs the hints of practice tasks 6 and 7 once, so that their solutions state what the programs give.

    python -B practice_runs.py        (from this folder; imports the lesson's programs)
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "public", "learn-code", "neuro-manifolds"))
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
for peak in (1.0, 4.0):
    w = F.make_field(np.random.default_rng(31), n_bins=3000, N=40, nu=8.0, peak=peak)
    Z = np.sqrt(w["K"][:2000] + 3 / 8)
    mu, Vt, var = R.pca_fit(Z)
    q, line = R.q_shuffle(np.random.default_rng(1), Z, var)
    print(f"task 6: peak {peak}: shuffle line keeps {q}; floor (median of the last 10 axis variances) {np.median(var[-10:]):.3f}")

w = F.clog_world(np.random.default_rng(2101), n_bins=3000)
Z = np.sqrt(w["K"] + 3 / 8)
D = np.diff(Z, axis=0)
for name, X in (("square-root counts", Z), ("bin-to-bin changes", D)):
    var = R.pca_fit(X[:2000])[2]
    e = R.heldout_curve(X[:2000], X[2000:], 20)
    print(f"task 7: {name}: first axis share {var[0] / var.sum():.3f}; held-out gain {1 - e.min() / e[0]:.3f} (best q {int(np.argmin(e))})")
