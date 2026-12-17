"""Does a GAN drop a group of real flowers? Petal measurements of Fisher's iris data.

The 150 flowers (50 each of setosa, versicolor and virginica) come with scikit-learn, so nothing is
downloaded. Each flower is one point: petal length and petal width in cm, standardised. Setosa
petals are much smaller than the other two species, so the data have a separate small group and a
larger elongated one. There are no known mode centres here, so fidelity and coverage are counted
the k-NN way of the foundation lesson (k = 3): a flower is covered when it lies inside the disc of
some generated point, the disc reaching to that point's third-nearest fellow generated point.
"""
import numpy as np
import torch
from sklearn.datasets import load_iris

from ring_common import GAN, knn_fidelity_coverage

torch.set_num_threads(2)
iris = load_iris()
petals = iris.data[:, 2:4]
species = iris.target
mean, std = petals.mean(0), petals.std(0)
points = (petals - mean) / std
print(f"{len(points)} flowers; petal length mean {mean[0]:.2f} cm (sd {std[0]:.2f}), width mean {mean[1]:.2f} cm (sd {std[1]:.2f})")


def sampler(n, rng):
    return points[rng.integers(0, len(points), n)]          # real mini-batch, drawn with replacement


def covered_by_species(fake, k=3):
    """Share of each species' flowers inside some generated point's disc (k-NN coverage, split by species)."""
    d_fake = np.linalg.norm(fake[:, None] - fake[None], axis=2)
    radius = np.sort(d_fake, axis=1)[:, k]                    # each generated point's disc
    d = np.linalg.norm(points[:, None] - fake[None], axis=2)  # flowers x generated points
    hit = (d <= radius[None, :]).any(1)
    return [hit[species == s].mean() for s in range(3)]


z = torch.tensor(np.random.default_rng(7).standard_normal((450, 16)), dtype=torch.float32)
print("\nafter 3000 steps; coverage per species is the share of that species' flowers covered")
print("method     seed  fidelity  coverage  setosa  versicolor  virginica")
for method, extra in [("plain", {}), ("r1", {"gamma": 10.0}), ("unrolled", {})]:
    for seed in range(3):
        gan = GAN(method, seed, sampler=sampler, **extra)
        for _ in range(3000):
            gan.step()
        fake = gan.samples(z)
        fid, cov = knn_fidelity_coverage(points, fake[:150])
        s = covered_by_species(fake[:150])
        print(f"{method:9s}  {seed:4d}  {fid:8.2f}  {cov:8.2f}  {s[0]:6.2f}  {s[1]:10.2f}  {s[2]:9.2f}")
