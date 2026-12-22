"""Annealed Langevin dynamics (Song and Ermon, 2019) on the two-bump data.

Part 1 uses the exact score of the blurred data q_sigma at each noise level.
Part 2 trains a noise-conditional score network s(x, sigma) with denoising score
matching on 4,000 data points and samples with it in the same way.
"""
import math

import numpy as np
import torch
from torch import nn

from sde_1d import MEANS, SDS, WEIGHTS, annealed_langevin, draw, langevin, share_below_zero, w1_to_data

SIGMAS = np.geomspace(4.0, 0.01, 10)   # sigma_1 = 4, wider than the whole data set; sigma_10 = 0.01


def blurred_score(x, sigma):
    """d/dx log q_sigma(x), where q_sigma is the data plus N(0, sigma^2) noise."""
    x = np.asarray(x, dtype=float)[..., None]
    var = SDS ** 2 + sigma ** 2
    log_own = np.log(WEIGHTS) - 0.5 * (x - MEANS) ** 2 / var - 0.5 * np.log(var)
    own = np.exp(log_own - log_own.max(-1, keepdims=True))
    own /= own.sum(-1, keepdims=True)
    return (own * (MEANS - x) / var).sum(-1)


def report(name, x):
    bad = ~np.isfinite(x)
    if bad.any():
        print(f'{name:44s} diverged: {bad.mean():.0%} of the samples are not finite numbers')
    else:
        print(f'{name:44s} {share_below_zero(x):10.3f} {w1_to_data(x):10.4f}')


print('noise levels:', ', '.join(f'{s:.3g}' for s in SIGMAS))
print(f'{"20,000 samples, start uniform on [-3, 3]":44s} {"below 0":>10s} {"W1":>10s}')
print(f'{"data (exact)":44s} {WEIGHTS[0]:10.3f} {0:10.4f}')
start = np.random.default_rng(0).uniform(-3, 3, 20000)
x = langevin(lambda v: blurred_score(v, SIGMAS[0]), start.copy(), 2e-5 * SIGMAS[0] ** 2 / SIGMAS[-1] ** 2, 100, np.random.default_rng(1))
report('one level, sigma = 4, 100 steps', x)
with np.errstate(over='ignore', invalid='ignore'):
    for eps in [2e-5, 1e-3]:
        x = annealed_langevin(blurred_score, SIGMAS, start.copy(), eps, 100, np.random.default_rng(1))
        report(f'annealed, eps = {eps:g}, 100 steps per level', x)

# ---------------------------------------------------------------- part 2: a learned score


class NoiseConditionalNet(nn.Module):
    """eps_hat(x_noisy, sigma); the score estimate is -eps_hat / sigma."""

    def __init__(self, hidden=128):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(2, hidden), nn.SiLU(), nn.Linear(hidden, hidden), nn.SiLU(),
                                 nn.Linear(hidden, hidden), nn.SiLU(), nn.Linear(hidden, 1))

    def forward(self, x, sigma):
        return self.net(torch.stack([x, torch.log(sigma)], dim=1)).squeeze(1)


def train(seed, steps=6000):
    torch.manual_seed(seed)
    data = torch.tensor(draw(4000, np.random.default_rng(2)), dtype=torch.float32)
    sig = torch.tensor(SIGMAS, dtype=torch.float32)
    model = NoiseConditionalNet()
    optimiser = torch.optim.Adam(model.parameters(), lr=1e-3)
    for step in range(steps):
        x0 = data[torch.randint(0, len(data), (256,))]
        sigma = sig[torch.randint(0, len(sig), (256,))]
        z = torch.randn(256)
        # lambda(sigma) = sigma^2 turns || s + z / sigma ||^2 into || -eps_hat + z ||^2
        loss = ((model(x0 + sigma * z, sigma) - z) ** 2).mean()
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    return model


def as_score(model):
    def score(x, sigma):
        with torch.no_grad():
            v = torch.tensor(x, dtype=torch.float32)
            s = torch.full_like(v, sigma)
            return (-model(v, s) / s).double().numpy()
    return score


def error(score, sigma, grid=np.linspace(-3, 3, 601)):
    """sigma x |learned - exact score|, root mean square over the blurred data."""
    var = SDS ** 2 + sigma ** 2
    density = (WEIGHTS * np.exp(-0.5 * (grid[:, None] - MEANS) ** 2 / var) / np.sqrt(var)).sum(1)
    w = density / density.sum()
    return np.sqrt((w * (sigma * (score(grid, sigma) - blurred_score(grid, sigma))) ** 2).sum())


print('\nthree networks trained on the same 4,000 points, 6,000 Adam steps each, different seeds')
print('seed   score error at sigma = ' + '   '.join(f'{SIGMAS[i]:.3g}' for i in (0, 3, 9)) + '   below 0       W1')
for seed in range(3):
    score = as_score(train(seed))
    errors = '   '.join(f'{error(score, SIGMAS[i]):.3f}' for i in (0, 3, 9))
    x = annealed_langevin(score, SIGMAS, start.copy(), 2e-5, 100, np.random.default_rng(1))
    print(f'{seed:4d}   {errors:>34s} {share_below_zero(x):10.3f} {w1_to_data(x):8.4f}')
