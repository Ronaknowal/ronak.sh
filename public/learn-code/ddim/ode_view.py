"""The deterministic step in scaled coordinates. Write xbar = x / sqrt(ab) and
rho = sqrt((1 - ab) / ab). Then x_t = sqrt(ab) x_0 + sqrt(1 - ab) eps becomes
xbar = x_0 + rho * eps, and the eta = 0 step becomes one Euler step:
    xbar_prev = xbar_t + (rho_prev - rho_t) * eps_hat.
"""
import math

import numpy as np

import mixture_1d as data
from ddim_core import timesteps
from ddpm_core import Schedule, linear_betas

sched = Schedule(linear_betas(1000))
ab = sched.alpha_bar.numpy()
rho = np.sqrt((1 - ab) / ab)

# 1. The two forms of the step agree for any numbers.
rng = np.random.default_rng(0)
x, eps_hat = rng.standard_normal(5), rng.standard_normal(5)
t, prev = 700, 350
x0_hat = (x - math.sqrt(1 - ab[t]) * eps_hat) / math.sqrt(ab[t])
ddim = math.sqrt(ab[prev]) * x0_hat + math.sqrt(1 - ab[prev]) * eps_hat
euler = math.sqrt(ab[prev]) * (x / math.sqrt(ab[t]) + (rho[prev] - rho[t]) * eps_hat)
print(f"step 700 -> 350, rho {rho[t]:.3f} -> {rho[prev]:.3f}: largest difference between the two forms {np.abs(ddim - euler).max():.1e}")


def run(x, steps, eps_fn):
    """eta = 0 sampling with a given noise prediction eps_fn(x, alpha_bar)."""
    for i, t in enumerate(steps):
        p = steps[i + 1] if i + 1 < len(steps) else 0
        e = eps_fn(x, ab[t])
        x = math.sqrt(ab[p]) * (x / math.sqrt(ab[t]) + (rho[p] - rho[t]) * e)
    return x


# 2. Data that are a single point c: the exact noise prediction is (x - sqrt(ab) c) / sqrt(1 - ab),
#    constant along every path, so Euler steps are exact and any number of steps lands on c.
c = 0.8
point_eps = lambda x, a: (x - math.sqrt(a) * c) / math.sqrt(1 - a)
starts = np.array([-2.0, 0.3, 1.7])
for S in (1, 2, 10):
    print(f"one data point at {c}: S = {S:<3} lands at {np.round(run(starts.copy(), timesteps(1000, S), point_eps), 6).tolist()}")

# 3. The two bumps: along the exact path from one start, the slope eps_hat changes while the
#    point is deciding which bump it belongs to, then settles.
x = np.array([0.1])
print("\ntwo bumps, start x_T = 0.1, 1,000 steps: slope eps_hat of xbar against rho along the path")
print("   step      rho     xbar   eps_hat")
for t in range(1000, 0, -1):
    e = data.best_eps(x, ab[t])
    if t in (1000, 600, 400, 300, 250, 200, 150, 100, 50, 10, 1):
        print(f"{t:6d}   {rho[t]:6.3f}   {x[0] / math.sqrt(ab[t]):6.3f}   {e[0]:7.4f}")
    x = math.sqrt(ab[t - 1]) * (x / math.sqrt(ab[t]) + (rho[t - 1] - rho[t]) * e)
print(f"lands at {x[0]:.4f}")
