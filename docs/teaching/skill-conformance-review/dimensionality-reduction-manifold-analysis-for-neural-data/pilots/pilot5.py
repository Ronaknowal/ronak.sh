"""Pilot 5 (seeds 1-10, base world only): program check of "shrink each axis", untuned, as fixed at design.
Every axis kept, weighted by max(0, 1 - s2 / var_j); s2 = mean count over gauges (raw) or 1/4 (square root).
Printed beside the best kept count and the shuffle line. Not for the page."""
import sys, time
import numpy as np
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
NTR = 2000
for seed in range(1, 11):
    rng = np.random.default_rng(seed)
    w = F.make_field(rng, n_bins=3000)
    Y, L = w["y"], w["lam"]; Lte = L[NTR:]
    base_err = np.mean((Y[:NTR].mean(0) - Lte) ** 2)
    out = []
    for norm in ("raw", "sqrt"):
        if norm == "raw":
            Z = Y; back = lambda X: X; s2 = Y[:NTR].mean()
        else:
            Z = np.sqrt(Y + 3 / 8); back = lambda X: np.maximum(X, 0) ** 2 - 3 / 8; s2 = 0.25
        mu, Vt, ev = R.pca_fit(Z[:NTR])
        wts = np.maximum(0, 1 - s2 / ev)
        S = mu + ((Z[NTR:] - mu) @ Vt.T * wts) @ Vt
        u_sh = np.mean((back(S) - Lte) ** 2) / base_err
        sc = [np.mean((back(R.recon(Z[NTR:], mu, Vt, k)) - Lte) ** 2) / base_err for k in range(31)]
        ksh = R.k_shuffle(rng, Z[:NTR], ev)
        out.append(f"{norm}: shrink {u_sh:.3f} (axes with weight > 0: {(wts > 0).sum()}) best {int(np.argmin(sc))}:{min(sc):.3f} shuffle {ksh}:{sc[ksh]:.3f}")
    print(f"seed {seed}: " + " | ".join(out), flush=True)
print(f"cpu {time.process_time() - t0:.1f} s")
