"""Sampling the exact flow of the two-bump data with Euler steps, then with an
adaptive solver, then after the pairs have been rectified.

Time runs from t = 0 (noise) to t = 1 (data). 20,000 noise draws, the same for every row.
"""
import numpy as np
from scipy.integrate import solve_ivp

from fm_1d import (DATA_MEAN, draw, euler, normal_cdf, data_quantile, rectified_map, share_below_zero, velocity,
                   w1_to_data)

rng = np.random.default_rng(0)
z = rng.standard_normal(20000)
floor = [w1_to_data(draw(20000, np.random.default_rng(10 + k))) for k in range(5)]
print(f'20,000 points drawn from the data themselves, five draws: W1 from {min(floor):.4f} to {max(floor):.4f}')

print('\nEuler steps on the exact velocity field')
print('  steps N   share below zero   mean of samples   W1 to the data')
for n in [1, 2, 3, 5, 10, 20, 100, 1000]:
    x = euler(velocity, z, n)
    print(f'{n:9d} {share_below_zero(x):18.3f} {x.mean():17.3f} {w1_to_data(x):16.4f}')
print(f'one step from t = 0: u_0(z) = E[x] - z, so every sample lands on the data mean {DATA_MEAN:.2f}')

print('\nadaptive RK45, all 20,000 samples as one system')
print('  tolerance   velocity evaluations   W1 to the data')
for tol in [1e-1, 1e-3, 1e-5]:
    sol = solve_ivp(lambda t, y: velocity(y, t), (0, 1), z, method='RK45', rtol=tol, atol=tol)
    print(f'{tol:11.0e} {sol.nfev:22d} {w1_to_data(sol.y[:, -1]):16.4f}')

print('\nwhere the flow sends a start: ODE (RK45, tol 1e-8) against the quantile map')
starts = np.array([-1.6449, -0.6745, -0.3853, 0.0, 0.6745, 1.6449])
sol = solve_ivp(lambda t, y: velocity(y, t), (0, 1), starts, method='RK45', rtol=1e-8, atol=1e-8)
print('        z    share of N(0,1) below z    ODE end point    data value with that share below')
for a, b, c in zip(starts, normal_cdf(starts), sol.y[:, -1]):
    print(f'{a:9.4f} {b:24.3f} {c:16.5f} {float(data_quantile(b)):24.5f}')

print('\nrectified pairs: each z with the point the flow sends it to')
x_flow = rectified_map(z)
x_indep = draw(20000, np.random.default_rng(1))
print(f'  mean squared length |x - z|^2: independent pairs {np.mean((x_indep - z) ** 2):.3f}, rectified pairs {np.mean((x_flow - z) ** 2):.3f}')
print('  the straight-line flow of the rectified pairs, one Euler step: '
      f'share below zero {share_below_zero(x_flow):.3f}, W1 {w1_to_data(x_flow):.4f}')
