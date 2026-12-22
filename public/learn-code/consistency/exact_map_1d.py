"""The map a deterministic sampler computes, and what it costs to compute it.

With the exact denoiser of the two bumps, the probability-flow ODE can be followed
exactly. This program (1) checks that the quantile map is the ODE's map by integrating
the ODE with SciPy's RK45, (2) follows four trajectories and shows that every point on
one trajectory has the same end point, and (3) measures how many denoiser calls Euler
(the DDIM step) and Heun steps need before they reproduce that map.
"""
import numpy as np
from scipy.integrate import solve_ivp
from scipy.special import ndtri

import two_bumps as tb

# (1) the quantile map is the ODE's map
starts = np.array([-120.0, -30.9, 0.0, 13.3, 131.6])
ode_end = []
for x in starts:
    sol = solve_ivp(lambda s, y: tb.ode_velocity(y, s), (tb.SIGMA_MAX, tb.SIGMA_MIN), [x], rtol=1e-9, atol=1e-9)
    ode_end.append(sol.y[0, -1])
print("start x at sigma = 80    ODE solved by RK45    quantile map")
for x, a in zip(starts, ode_end):
    print(f"{x:21.1f}    {a:18.6f}    {tb.exact_map(x, tb.SIGMA_MAX):12.6f}")

# (2) four trajectories: x at several noise levels, and the end point computed from each
levels = [80.0, 10.0, 2.0, 0.5, 0.1, 0.002]
print("\nfour trajectories, started at the 5%, 35%, 50% and 95% points of N(0, 80^2)")
print("sigma        " + "".join(f"{s:>11g}" for s in levels))
for u in (0.05, 0.35, 0.50, 0.95):
    xs = [tb.quantile(tb.cdf(80 * ndtri(u), 80.0), s) for s in levels]
    ends = [tb.exact_map(x, s) for x, s in zip(xs, levels)]
    print(f"u = {u:.2f}  x " + "".join(f"{np.round(x, 4) + 0.0:11.4f}" for x in xs))
    print(f"  f(x, sigma)" + "".join(f"{e:11.4f}" for e in ends))

# (3) the price of following the ODE with few steps
n = 4000
x_T = tb.SIGMA_MAX * ndtri((np.arange(n) + 0.5) / n)  # evenly spaced quantiles of N(0, 80^2)
target = tb.exact_map(x_T, tb.SIGMA_MAX)
print(f"\n{n} starts at evenly spaced quantiles of N(0, 80^2); grid of noise levels as in the paper")
print(f"the exact map itself: W1 to the data {tb.w1(target):.4f}")
noise_floor = np.array([tb.w1(tb.sample_data(n, np.random.default_rng(seed))) for seed in range(300)])
print(f"4000 random draws from the data themselves, 300 repeats: W1 mean {noise_floor.mean():.4f}, "
      f"5% to 95% of repeats from {np.quantile(noise_floor, 0.05):.4f} to {np.quantile(noise_floor, 0.95):.4f}")
print("steps   Euler: calls   mean |error|      W1     Heun: calls   mean |error|      W1")
for steps in (1, 2, 4, 8, 16, 32, 64):
    sig = tb.karras_sigmas(steps + 1)[::-1]
    rows = []
    for step in (tb.euler_step, tb.heun_step):
        x = x_T.copy()
        for s, s_next in zip(sig[:-1], sig[1:]):
            x = step(x, s, s_next)
        rows.append((np.abs(x - target).mean(), tb.w1(x)))
    print(f"{steps:5d}   {steps:12d}   {rows[0][0]:12.4f}  {rows[0][1]:7.4f}     {2 * steps:11d}   {rows[1][0]:12.4f}  {rows[1][1]:7.4f}")
