"""One small field, step by step: the population matrix, PCA by the SVD, the three ways to count,
and why held-out input error cannot choose the kept count.

12 gauges, 1,200 bins of 1 s (the first 800 fit, the last 400 are held out), narrowness 4,
peak 2 clicks per bin, pressure SD 0.3. Square-root counts. Seed 7.
"""
import numpy as np
from sklearn.decomposition import PCA
import field as F
import rules as R

rng = np.random.default_rng(7)
w = F.make_field(rng, n_bins=1200, N=12)
K = w["K"]
print("population matrix: rows = bins, columns = gauges:", K.shape)
print("first three bins of clicks:")
for t in range(3):
    print("  ", " ".join(f"{int(v):2d}" for v in K[t]))

Z = np.sqrt(K + 3 / 8)                               # square root steadies the Poisson spread
Ztr, Zte = Z[:800], Z[800:]
mu = Ztr.mean(0)
U_, s, Vt = np.linalg.svd(Ztr - mu, full_matrices=False)
var = s ** 2 / (len(Ztr) - 1)                        # variance along each axis
print("\nvariance along each axis:", " ".join(f"{v:.3f}" for v in var))
print("same from scikit-learn's PCA:", np.allclose(var, PCA().fit(Ztr).explained_variance_))

share = np.cumsum(var) / var.sum()
print("cumulative share:", " ".join(f"{v:.2f}" for v in share))
print("80% rule keeps", R.q_share(var, 0.8), "axes; largest gap keeps", R.q_gap(var))
pr = var.sum() ** 2 / (var ** 2).sum()
print(f"participation ratio PR = (sum var)^2 / sum var^2 = {pr:.2f}")

q_sh, line = R.q_shuffle(rng, Ztr, var)
print("shuffle line (95th percentile of slid copies):", " ".join(f"{v:.3f}" for v in line[:5]), "...")
print("shuffle line keeps", q_sh, "axes")

scores = (Zte - mu) @ Vt[:2].T                        # coordinates of held-out bins on the first two axes
print("\nfirst held-out bin on axes 1 and 2:", np.round(scores[0], 3))
err = [np.mean((R.recon(Zte, mu, Vt, q) - Zte) ** 2) for q in range(13)]
print("held-out input error by kept count 0..12:")
print("  ", " ".join(f"{e:.3f}" for e in err))
print("never rises:", all(b <= a + 1e-12 for a, b in zip(err, err[1:])))
