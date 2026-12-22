"""Sampling the two-bump data by running the forward SDEs backwards, with the exact score.

With the score known exactly, every error left comes from the sampler: how many steps
it takes and whether it corrects its marginal with Langevin steps.
"""
import numpy as np

from sde_1d import VE, VP, draw, exact_score, flow_ode, predictor_corrector, reverse_sde, share_below_zero, w1_to_data

n = 50000
print(f'{n:,} samples each; the data have 0.350 below zero.')
floor = [w1_to_data(draw(n, np.random.default_rng(seed))) for seed in range(5)]
print(f'{n:,} points drawn from the data themselves, five draws: W1 from {min(floor):.4f} to {max(floor):.4f}')
print('W1 (share below zero) by number of steps N')
print('SDE  sampler                   ' + ''.join(f'{f"N = {N}":>17s}' for N in [10, 20, 50, 100, 1000]))
for name, sde in [('VE', VE()), ('VP', VP())]:
    score = exact_score(sde)
    for label, run in [('reverse SDE', lambda x, N, rng: reverse_sde(sde, score, x, N, rng)),
                       ('predictor-corrector', lambda x, N, rng: predictor_corrector(sde, score, x, N, rng)),
                       ('probability-flow ODE', lambda x, N, rng: flow_ode(sde, score, x, N))]:
        cells = []
        for N in [10, 20, 50, 100, 1000]:
            rng = np.random.default_rng(N)
            x = run(sde.prior_sd() * rng.standard_normal(n), N, rng)
            cells.append(f'{w1_to_data(x):.4f} ({share_below_zero(x):.3f})')
        print(f'{name}   {label:22s}' + ''.join(f'{c:>17s}' for c in cells))

# ---------------------------------------------------------------- DDPM's ancestral step on the same SDE
vp, score = VP(), exact_score(VP())
N = 1000
print('\nOne reverse step of the VP SDE at N = 1000 (beta_i = beta(t) / N), from x = 0.5 with z = 0:')
print('     t    Euler-Maruyama    DDPM ancestral    difference')
for t in [1.0, 0.5, 0.1]:
    b = vp.beta(t) / N
    s = score(np.array([0.5]), t)[0]
    euler = 0.5 + (0.5 * b * 0.5 + b * s)
    ancestral = (0.5 + b * s) / np.sqrt(1 - b)
    print(f'{t:6.1f} {euler:17.6f} {ancestral:17.6f} {ancestral - euler:13.2e}')


def ancestral(x, rng):
    ts = np.linspace(1.0, 0.0, N + 1)
    for i in range(N):
        b = vp.beta(ts[i]) / N
        x = (x + b * score(x, ts[i])) / np.sqrt(1 - b)
        if i < N - 1:
            x = x + np.sqrt(b) * rng.standard_normal(x.shape)
    return x


rng = np.random.default_rng(7)
x = ancestral(rng.standard_normal(n), rng)
print(f'DDPM ancestral sampling, N = 1000, exact score: W1 {w1_to_data(x):.4f} ({share_below_zero(x):.3f})')
