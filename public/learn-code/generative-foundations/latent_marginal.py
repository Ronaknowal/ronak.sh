"""Hidden variables: infer the route from a time, then estimate a marginal density
p(x) = integral of p(x | z) p(z) dz that has no closed form."""
import json
import math

import numpy as np

from commute_common import (HERE, ROUTES, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, normal_logpdf,
                            route_posterior)

print("which route? p(route | time) under the three-route model")
for x in (30.0, 41.2):
    post = route_posterior(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)[0]
    joint = TRUE_WEIGHTS * np.exp(normal_logpdf(x, TRUE_MEANS, TRUE_SDS))
    print(f"  x = {x} min: p(x, route) = " + ", ".join(f"{r} {j:.5f}" for r, j in zip(ROUTES, joint))
          + f"; sum p(x) = {joint.sum():.5f}")
    print("               p(route | x) = " + ", ".join(f"{r} {p:.3f}" for r, p in zip(ROUTES, post)))

# A continuous hidden variable: traffic level z ~ N(0, 1); minutes x | z ~ N(30 exp(0.3 z), 2^2).
A, B, NOISE = 30.0, 0.3, 2.0


def log_p_x_given_z(x, z):
    return normal_logpdf(x, A * np.exp(B * z), NOISE)


def exact_density(x):
    """The integral over z, done on a fine grid: possible only because z has one dimension."""
    z = np.linspace(-9, 9, 180_001)
    integrand = np.exp(log_p_x_given_z(x, z) + normal_logpdf(z, 0.0, 1.0))
    return integrand.sum() * (z[1] - z[0])


rng = np.random.default_rng(11)
repeats, result = 200, {}
print("\nMonte Carlo: average p(x | z) over K draws of z from p(z), repeated 200 times")
for x in (30.0, 60.0):
    exact = exact_density(x)
    print(f"  x = {x:.0f} min, grid integral p(x) = {exact:.6f} per minute (log {math.log(exact):.3f})")
    result[str(int(x))] = {"exact": exact, "estimates": {}}
    for k in (1, 10, 100, 1000):
        z = rng.standard_normal((repeats, k))
        est = np.exp(log_p_x_given_z(x, z)).mean(axis=1)
        result[str(int(x))]["estimates"][str(k)] = [float(f"{e:.6g}") for e in est]
        with np.errstate(divide="ignore"):
            mean_log = np.mean(np.log(est))
        zeros = np.mean(est < 1e-12)
        print(f"    K = {k:4d}: mean {est.mean():.6f}, relative spread {est.std() / exact:6.2f}, "
              f"share below 1e-12 {zeros:.2f}, mean log estimate {mean_log:.3f}")

with open(HERE / "monte_carlo.json", "w", encoding="utf-8") as f:
    json.dump(result, f)
