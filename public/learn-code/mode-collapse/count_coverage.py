"""Count fidelity and coverage on the ring for four made-up generators.

Two ways of counting:
  by modes   we know the eight centres, so each sample is checked against its nearest centre
  by k-NN    the counting of the foundation lesson, which needs no centres: each point gets a
             disc reaching to its k-th nearest neighbour in its own set (k = 3)
"""
import numpy as np

from ring_common import CENTRES, K, NEAR, SD, coverage, knn_fidelity_coverage, sample_ring


rng = np.random.default_rng(3)
n = 2000
real = sample_ring(n, rng)

three = CENTRES[rng.choice([0, 1, 2], n)] + SD * rng.standard_normal((n, 2))
wide = CENTRES[rng.integers(0, K, n)] + 4 * SD * rng.standard_normal((n, 2))
angle = rng.uniform(0, 2 * np.pi, n)
circle = 2.0 * np.c_[np.cos(angle), np.sin(angle)] + SD * rng.standard_normal((n, 2))

print(f"a sample is good within {NEAR:.2f} of a centre (3 standard deviations);")
print("a mode is covered when at least 1% of the samples are good samples there\n")
print("generator                 good share  modes covered  good samples per mode            k-NN fidelity  k-NN coverage")
fresh = sample_ring(n, np.random.default_rng(4))
for name, x in [("the ring itself", fresh), ("three modes only", three),
                ("all modes, 4x too wide", wide), ("a smooth circle", circle)]:
    c = coverage(x)
    f, cv = knn_fidelity_coverage(real[:1000], x[:1000])
    print(f"{name:24s}  {c['good_share']:10.3f}  {c['covered']:13d}  {str(c['per_mode']):31s}  {f:13.3f}  {cv:13.3f}")

print(f"\nshare of one round 2-D Gaussian within 3 standard deviations: 1 - exp(-9/2) = {1 - np.exp(-4.5):.4f}")
