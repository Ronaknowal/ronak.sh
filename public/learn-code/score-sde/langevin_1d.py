"""Langevin dynamics with the exact score of the two-bump data, and nothing else.

20,000 points start spread evenly over [-3, 3] and follow
x <- x + step/2 * score(x) + sqrt(step) z. Each point settles into the bump on its
own side of the gap; whether it ever crosses decides the share of points in each bump.
"""
import numpy as np

from sde_1d import MEANS, SDS, WEIGHTS, langevin, share_below_zero, w1_to_data


def data_score(x):
    """d/dx log p(x) for the data themselves."""
    x = np.asarray(x, dtype=float)[..., None]
    var = SDS ** 2
    log_own = np.log(WEIGHTS) - 0.5 * (x - MEANS) ** 2 / var - 0.5 * np.log(var)
    own = np.exp(log_own - log_own.max(-1, keepdims=True))
    own /= own.sum(-1, keepdims=True)
    return (own * (MEANS - x) / var).sum(-1)


rng = np.random.default_rng(0)
start = rng.uniform(-3, 3, 20000)
print(f'data: {WEIGHTS[0]:.3f} of the values below zero')
print(f'start, uniform on [-3, 3]: {share_below_zero(start):.3f} below zero')
print()
print('step size   steps   time (steps x step)   share below zero   W1 to the data')
for step, steps in [(1e-3, 100), (1e-3, 1000), (1e-3, 10000), (1e-2, 10000)]:
    x = langevin(data_score, start.copy(), step, steps, np.random.default_rng(1))
    print(f'{step:9.0e} {steps:7d} {step * steps:13.1f} {share_below_zero(x):20.3f} {w1_to_data(x):16.4f}')

between = np.linspace(-0.9, 0.7, 16001)   # inside the gap, away from the bump centres
cut = between[np.argmin(np.abs(data_score(between)))]
print(f'\nthe score is zero between the bumps at x = {cut:.3f}; '
      f'{(start < cut).mean():.3f} of the starting points lie left of it')
print(f'score one sd right of each bump centre: {data_score(MEANS[0] + SDS[0]):.2f} and {data_score(MEANS[1] + SDS[1]):.2f}'
      ' (minus 1 / sd, whatever the weights)')
