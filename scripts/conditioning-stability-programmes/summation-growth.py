import math

import numpy as np

rng = np.random.default_rng(20261018)
values = rng.random(10**6).astype(np.float32)
exact = math.fsum(values.astype(np.float64))
n = values.size
u = 2.0**-24

total = np.float32(0)
for value in values:
    total = np.float32(total + value)
naive = abs(float(total) - exact) / exact
pairwise = abs(float(np.sum(values)) - exact) / exact
lam = math.sqrt(2 * math.log(2 * n / 0.01)) / (1 - u)
probabilistic = math.exp(lam * math.sqrt(n) * u + n * u * u / (1 - u)) - 1

print(f"n = {n}, float32 unit roundoff u = 2^-24")
print(f"deterministic bound (n-1)u: {(n - 1) * u:.4f}")
print(f"probabilistic bound, 99% (lambda = {lam:.3f}): {probabilistic:.3e}")
print(f"naive float32 loop: relative error {naive:.3e} = {naive / u:.1f} u")
print(f"NumPy pairwise np.sum: relative error {pairwise:.3e}")
