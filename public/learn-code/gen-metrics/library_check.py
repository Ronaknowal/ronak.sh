"""The same scores from library parts: scikit-learn's kernel and neighbour search, NumPy's eigenvalues."""
import numpy as np
from sklearn.metrics.pairwise import polynomial_kernel
from sklearn.neighbors import NearestNeighbors

from metrics_core import Reader, candidates, frechet, kid, load_digit_splits, neighbour_scores

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real, fake = reader.features(pixels[held]), reader.features(candidates()["latent diffusion"])
n, d = real.shape

# KID: scikit-learn's polynomial kernel is (gamma x.y + coef0)^degree
k = lambda a, b: polynomial_kernel(a, b, degree=3, gamma=1 / d, coef0=1)
off = ~np.eye(n, dtype=bool)
print(f"KID           ours {kid(fake, real):.6f}   scikit-learn {k(fake, fake)[off].mean() + k(real, real)[off].mean() - 2 * k(fake, real).mean():.6f}")

# Frechet: tr sqrt(C1 C2) is the sum of square roots of the eigenvalues of C1 C2
C1, C2 = (np.cov(x, rowvar=False) + 1e-6 * np.eye(d) for x in (fake, real))
roots = np.sqrt(np.maximum(np.linalg.eigvals(C1 @ C2).real, 0)).sum()
fd = ((fake.mean(0) - real.mean(0)) ** 2).sum() + np.trace(C1) + np.trace(C2) - 2 * roots
print(f"Frechet       ours {frechet(fake, real):.6f}   eigenvalues  {fd:.6f}")

# coverage: neighbour 0 of a point in its own set is the point itself
radius = NearestNeighbors(n_neighbors=6).fit(real).kneighbors(real)[0][:, 5]
closest = NearestNeighbors(n_neighbors=1).fit(fake).kneighbors(real)[0][:, 0]
print(f"coverage      ours {neighbour_scores(real, fake)['coverage']:.6f}   scikit-learn {(closest <= radius).mean():.6f}")
