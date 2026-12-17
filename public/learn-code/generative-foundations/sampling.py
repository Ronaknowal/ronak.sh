"""Turn random numbers into new commute times, two ways."""
import math
from statistics import NormalDist

import numpy as np

from commute_common import (ROUTES, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, load_commutes,
                            sample_mixture)

data = load_commutes()
u, eps = np.array(data["noise_u"]), np.array(data["noise_eps"])

print("ancestral sampling: u picks a route, eps sets the minutes")
route, x = sample_mixture(u[:5], eps[:5], TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)
for i in range(5):
    k = route[i]
    print(f"  u = {u[i]:.4f} -> {ROUTES[k]:5s}  x = {TRUE_MEANS[k]:.0f} + {TRUE_SDS[k]:.0f} x ({eps[i]:+.4f})"
          f" = {x[i]:.2f} min")

# Where does eps come from? One more uniform number through the inverse normal CDF.
v = 0.40804
print(f"\na standard normal from a uniform: eps = inverse_cdf({v}) = {NormalDist().inv_cdf(v):+.4f}")


def mixture_cdf(t):
    return sum(w * NormalDist(m, s).cdf(t) for w, m, s in zip(TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS))


def inverse_cdf(p, lo=-20.0, hi=120.0):
    """Bisection: the time t with mixture_cdf(t) = p."""
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if mixture_cdf(mid) < p else (lo, mid)
    return (lo + hi) / 2


print("\ninverse-CDF sampling: one uniform number per time")
for p in (0.10, 0.50, 0.90):
    print(f"  u = {p:.2f} -> x = {inverse_cdf(p):.2f} min")

rng = np.random.default_rng(7)
n = 100_000
route, x = sample_mixture(rng.random(n), rng.standard_normal(n), TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)
print(f"\n{n:,} ancestral samples")
print("  route shares:", ", ".join(f"{r} {np.mean(route == k):.3f}" for k, r in enumerate(ROUTES)))
for a, b in ((15, 20), (30, 35), (50, 55)):
    expected = mixture_cdf(b) - mixture_cdf(a)
    print(f"  share in {a}-{b} min: {np.mean((x > a) & (x < b)):.4f} (area under the density {expected:.4f})")
