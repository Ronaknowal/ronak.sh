"""The counted rule with a library: scikit-learn's PCA on the same stored bars as numpy's eigh.
2,000 bars of the choir whose sections sing a little together (seed 7). Run: python -B library_route.py"""
import numpy as np
import sklearn
from sklearn.decomposition import PCA
from choir import world, bars, truth
from rules import run_rule, angle_deg

mu, C = world(cross=0.25)
X = bars(np.random.default_rng(7), 2000, mu, C)
u_true = truth(mu, C)['C']['u1']

val, vec = np.linalg.eigh(np.cov(X.T))            # by hand: covariance of the centred bars, top eigenvector
u_numpy = vec[:, -1]
pca = PCA(n_components=1).fit(X)                  # the library centres the bars itself
u_sklearn = pca.components_[0]

print("scikit-learn", sklearn.__version__)
print(f"angle numpy vs scikit-learn: {angle_deg(u_numpy[None], u_sklearn)[0]:.6f} degrees")
print(f"angle to the true PC1: counted rule {angle_deg(u_numpy[None], u_true)[0]:.2f} degrees")
w, _, _ = run_rule(X[None], 'oja_c', 0.003, every=10 ** 9)
print(f"Oja's rule, one pass over the same bars, constant step 0.003: {angle_deg(w, u_true)[0]:.2f} degrees")
print(f"share of variance on PC1 (scikit-learn): {pca.explained_variance_ratio_[0]:.3f}")
