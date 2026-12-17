"""Density is probability per minute: evaluate it, turn it into probability, change units."""
import math

import numpy as np

from commute_common import ROUTES, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, mixture_logpdf


def density(x):
    return float(np.exp(mixture_logpdf(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS))[0])


def normal_cdf(x, mean, sd):
    return 0.5 * (1 + math.erf((x - mean) / (sd * math.sqrt(2))))


def probability_between(a, b, weights, means, sds):
    """P(a < X < b): the area under the density, one normal CDF difference per route."""
    return sum(w * (normal_cdf(b, m, s) - normal_cdf(a, m, s))
               for w, m, s in zip(weights, means, sds))


print("density of the commute distribution (per minute)")
for x in (18, 25, 34, 52):
    print(f"  p({x} min) = {density(x):.4f} per minute")

p = probability_between(30, 35, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)
print(f"P(30 < X < 35) = {p:.4f}   (area under the curve)")
print(f"width x density at 32.5 = 5 x {density(32.5):.4f} = {5 * density(32.5):.4f}   (rectangle estimate)")
print(f"P(X = 30.0 exactly) = 0; P(29.95 < X < 30.05) = "
      f"{probability_between(29.95, 30.05, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS):.5f}")

grid = np.linspace(-20, 120, 140_001)
step = grid[1] - grid[0]
area = np.exp(mixture_logpdf(grid, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)).sum() * step
print(f"total area under the curve = {area:.6f}")

print("\nthe same distribution measured in hours")
for x in (18, 34):
    print(f"  p({x} min) = {density(x):.4f} per minute = {60 * density(x):.3f} per hour")

print("\na spike against a bump")
spike_w, spike_m, spike_s = 0.02, 25.0, 0.05
spike_peak = spike_w / (spike_s * math.sqrt(2 * math.pi))
print(f"  spike: weight {spike_w}, sd {spike_s} min -> peak density {spike_peak:.3f} per minute, "
      f"P(24 < X < 26) = {spike_w * (normal_cdf(26, spike_m, spike_s) - normal_cdf(24, spike_m, spike_s)):.4f}")
bus = ROUTES.index("bus")
w, m, s = TRUE_WEIGHTS[bus], TRUE_MEANS[bus], TRUE_SDS[bus]
print(f"  bus bump: weight {w}, sd {s} min -> peak density {w / (s * math.sqrt(2 * math.pi)):.3f} per minute, "
      f"P(30 < X < 38) = {w * (normal_cdf(38, m, s) - normal_cdf(30, m, s)):.4f}")
