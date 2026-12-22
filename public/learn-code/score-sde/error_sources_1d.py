"""Three separate sources of error in score-based sampling, measured one at a time on the
two-bump data: a wrong starting distribution, a learned score, and too few steps.

Part 1 keeps the exact score and many steps and changes only where sampling starts.
Part 2 keeps the exact start and many steps and swaps in a trained network for the score.
"""
import numpy as np
import torch
from scipy.integrate import solve_ivp

import score_sde_core as core
import sde_1d as exact
from sde_1d import draw, share_below_zero, w1_to_data

n = 20000
DATA_MEAN = float(exact.WEIGHTS @ exact.MEANS)
DATA_VAR = float(exact.WEIGHTS @ (exact.SDS ** 2 + exact.MEANS ** 2)) - DATA_MEAN ** 2


def ode(sde, score, x, tol=1e-6, t_end=0.0):
    """The probability-flow ODE from t = 1 to t_end with RK45."""
    def velocity(t, v):
        return sde.f(v, t) - 0.5 * sde.g(t) ** 2 * score(v, t)
    return solve_ivp(velocity, (1.0, t_end), x, method='RK45', rtol=tol, atol=tol).y[:, -1]


def exact_p1(sde, rng):
    """Draws from the true p_1: data pushed through the forward kernel."""
    scale, var = sde.kernel(1.0)
    return scale * draw(n, rng) + np.sqrt(var) * rng.standard_normal(n)


def row(label, x):
    return f'{label:40s} {x.mean():8.4f} {share_below_zero(x):9.3f} {w1_to_data(x):9.4f}'


print('Part 1: exact score, 1,000 steps (ODE: RK45). VE SDE with different sigma_max.')
print(f'data: mean {DATA_MEAN:.4f}, variance {DATA_VAR:.4f}, share below zero 0.350')
print(f'{"":40s} {"mean":>8s} {"below 0":>9s} {"W1":>9s}')
for sigma_max in [1.0, 2.0, 4.0, 8.0]:
    sde = exact.VE(0.01, sigma_max)
    score = exact.exact_score(sde)
    scale, var = sde.kernel(1.0)
    print(f'sigma_max = {sigma_max:g}: p_1 has mean {DATA_MEAN:.2f} and sd {np.sqrt(var + DATA_VAR):.3f}; sampling starts from N(0, {sigma_max:g}^2)')
    for start_name in ['N(0, sigma_max^2)', 'true p_1']:
        rng = np.random.default_rng(int(sigma_max * 10))
        x1 = sigma_max * rng.standard_normal(n) if start_name != 'true p_1' else exact_p1(sde, rng)
        print(row(f'  start {start_name}, reverse SDE', exact.reverse_sde(sde, score, x1.copy(), 1000, rng)))
        print(row(f'  start {start_name}, flow ODE', ode(sde, score, x1.copy())))

print('\nPart 2: true p_1 as the start, 1,000 steps (ODE: RK45 to t = 0.001, where the network is still defined);')
print('exact score against a trained one.')
data = draw(4000, np.random.default_rng(2))[:, None]
for name, sde, model_sde in [('VE', exact.VE(), core.VE()), ('VP', exact.VP(), core.VP())]:
    torch.manual_seed(0)
    net = core.ScoreNet(model_sde, 1)
    log = core.train(net, data, 8000, report=8000)

    def learned(x, t, net=net):
        with torch.no_grad():
            v = torch.as_tensor(np.asarray(x, dtype=float)).view(-1, 1)
            return net(v, torch.full((v.shape[0],), float(t), dtype=torch.float64)).view(-1).numpy()

    print(f'{name}: network trained for 8,000 steps on 4,000 points, final loss {log[-1][1]:.4f}')
    for label, score in [('exact score', exact.exact_score(sde)), ('trained network', learned)]:
        rng = np.random.default_rng(5)
        x1 = exact_p1(sde, rng)
        print(row(f'  {label}, reverse SDE', exact.reverse_sde(sde, score, x1.copy(), 1000, rng)))
        print(row(f'  {label}, flow ODE', ode(sde, score, x1.copy(), t_end=1e-3)))
