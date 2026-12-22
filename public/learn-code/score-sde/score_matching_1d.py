"""Learning a score from samples alone, two ways, on 4,000 points of the two-bump data.

Implicit score matching (Hyvarinen, 2005) minimises E[ s(x)^2 / 2 + s'(x) ], which needs
only the samples and the derivative of the model. Denoising score matching (Vincent, 2011)
adds noise of size sigma and regresses s(x + sigma z) on -z / sigma.
"""
import numpy as np
import torch
from torch import nn

from sde_1d import MEANS, SDS, WEIGHTS, draw

torch.manual_seed(0)
data = torch.tensor(draw(4000, np.random.default_rng(2)), dtype=torch.float64)


def exact(x, sigma=0.0):
    """Score of the data blurred by N(0, sigma^2) noise."""
    x = np.asarray(x, dtype=float)[..., None]
    var = SDS ** 2 + sigma ** 2
    log_own = np.log(WEIGHTS) - 0.5 * (x - MEANS) ** 2 / var - 0.5 * np.log(var)
    own = np.exp(log_own - log_own.max(-1, keepdims=True))
    own /= own.sum(-1, keepdims=True)
    return (own * (MEANS - x) / var).sum(-1)


# ---------------------------------------------------------------- 1. a Gaussian score model
# s(x) = -(x - mu) / v. The implicit objective is E[(x - mu)^2 / (2 v^2)] - 1 / v.
mu = torch.zeros(1, dtype=torch.float64, requires_grad=True)
log_v = torch.zeros(1, dtype=torch.float64, requires_grad=True)
optimiser = torch.optim.Adam([mu, log_v], lr=0.05)
for _ in range(2000):
    v = log_v.exp()
    loss = ((data - mu) ** 2 / (2 * v ** 2)).mean() - 1 / v
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()
print('Gaussian score model fitted by implicit score matching:')
print(f'  mu = {mu.item():.4f}, v = {log_v.exp().item():.4f}; sample mean {data.mean():.4f}, '
      f'sample variance {data.var(unbiased=False):.4f}')


# ---------------------------------------------------------------- 2. a network, two objectives
def network():
    return nn.Sequential(nn.Linear(1, 64), nn.SiLU(), nn.Linear(64, 64), nn.SiLU(),
                         nn.Linear(64, 1)).double()


def implicit_loss(model, x):
    x = x.view(-1, 1).requires_grad_(True)
    s = model(x)
    ds = torch.autograd.grad(s.sum(), x, create_graph=True)[0]   # s'(x), one backward pass
    return (0.5 * s ** 2 + ds).mean()


def denoising_loss(model, x, sigma):
    z = torch.randn_like(x)
    return ((model((x + sigma * z).view(-1, 1)).view(-1) + z / sigma) ** 2).mean() / 2


results = {}
for name, loss_fn in [('implicit', lambda m, x: implicit_loss(m, x)),
                      ('denoising, sigma = 0.1', lambda m, x: denoising_loss(m, x, 0.1))]:
    torch.manual_seed(1)
    model = network()
    optimiser = torch.optim.Adam(model.parameters(), lr=1e-3)
    for step in range(5000):
        x = data[torch.randint(0, len(data), (256,))]
        loss = loss_fn(model, x)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    results[name] = model


def rms(name, target_sigma, lo, hi):
    grid = np.linspace(lo, hi, 400)
    with torch.no_grad():
        s = results[name](torch.tensor(grid).view(-1, 1)).view(-1).numpy()
    return np.sqrt(np.mean((s - exact(grid, target_sigma)) ** 2))


inside = (-1.2, -0.8, 0.5, 1.1)
print('\nroot-mean-square gap between the network and an exact score')
print('objective                   compared with        inside the bumps   in the gap [-0.6, 0.3]')
for name, sigma in [('implicit', 0.0), ('denoising, sigma = 0.1', 0.0), ('denoising, sigma = 0.1', 0.1)]:
    target = 'data score' if sigma == 0 else 'score at sigma 0.1'
    bumps = np.sqrt((rms(name, sigma, *inside[:2]) ** 2 + rms(name, sigma, *inside[2:]) ** 2) / 2)
    print(f'{name:26s}  {target:18s} {bumps:16.2f} {rms(name, sigma, -0.6, 0.3):22.2f}')
inside_gap = ((data > -0.6) & (data < 0.3)).sum().item()
print(f'\ntraining points inside the gap [-0.6, 0.3]: {inside_gap} of {len(data)}')
