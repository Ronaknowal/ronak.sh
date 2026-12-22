"""Consistency models on tensors: the parameterisation that builds in the boundary
condition, the consistency distillation and consistency training losses, the training
loop with a target network, and multistep consistency sampling.

Notation follows Song, Dhariwal, Chen and Sutskever (2023) except that the noise level is
called sigma (they write t): x_sigma = x_0 + sigma * z, and a grid of noise levels
sigma_1 = sigma_min < ... < sigma_N = sigma_max. A teacher is any function
teacher(x, s, s_next) that takes one step of the probability-flow ODE from s down to s_next.
"""
import copy
import math

import torch
from torch import nn


def c_skip(sigma, sigma_min, sigma_data=0.5):
    """Weight of the input: 1 at sigma_min, falling towards 0 at large noise."""
    return sigma_data**2 / ((sigma - sigma_min) ** 2 + sigma_data**2)


def c_out(sigma, sigma_min, sigma_data=0.5):
    """Weight of the network: 0 at sigma_min, so f(x, sigma_min) = x exactly."""
    return sigma_data * (sigma - sigma_min) / torch.sqrt(sigma_data**2 + sigma**2)


def c_in(sigma, sigma_data=0.5):
    """Input scaling, so that the network sees values of about unit size at every level."""
    return 1 / torch.sqrt(sigma**2 + sigma_data**2)


class ConsistencyNet(nn.Module):
    """f_theta(x, sigma) = c_skip(sigma) x + c_out(sigma) F_theta(c_in(sigma) x, log sigma)."""

    def __init__(self, dim, sigma_min, hidden=64, depth=3, n_freq=4, sigma_data=0.5):
        super().__init__()
        self.sigma_min, self.sigma_data, self.n_freq = sigma_min, sigma_data, n_freq
        sizes = [dim + 2 * n_freq] + [hidden] * depth
        layers = []
        for a, b in zip(sizes[:-1], sizes[1:]):
            layers += [nn.Linear(a, b), nn.SiLU()]
        self.net = nn.Sequential(*layers, nn.Linear(hidden, dim))

    def features(self, x, sigma):
        angle = (0.25 * torch.log(sigma)).view(-1, 1) * (2.0 ** torch.arange(self.n_freq, dtype=torch.float32))
        return torch.cat([c_in(sigma, self.sigma_data).view(-1, 1) * x, angle.sin(), angle.cos()], dim=1)

    def forward(self, x, sigma):
        sigma = sigma.view(-1, 1)
        F = self.net(self.features(x, sigma.view(-1)))
        return c_skip(sigma, self.sigma_min, self.sigma_data) * x + c_out(sigma, self.sigma_min, self.sigma_data) * F


def ema_update(target, online, mu):
    """theta_minus <- mu * theta_minus + (1 - mu) * theta, without gradients."""
    with torch.no_grad():
        for p_t, p in zip(target.parameters(), online.parameters()):
            p_t.mul_(mu).add_(p, alpha=1 - mu)


def pair(x0, sigmas, generator):
    """Pick an interval [sigma_n, sigma_n+1] of the grid for every example, and one noise draw."""
    n = torch.randint(0, len(sigmas) - 1, (x0.shape[0],), generator=generator)
    return sigmas[n], sigmas[n + 1], torch.randn(x0.shape, generator=generator)


def cd_loss(student, target, teacher, x0, sigmas, generator):
    """Consistency distillation: the student at x_{sigma_n+1} must agree with the target
    network at the point one teacher step brings it to, x_hat at sigma_n."""
    s, s_next, z = pair(x0, sigmas, generator)
    x_hi = x0 + s_next.view(-1, 1) * z
    with torch.no_grad():
        x_lo = teacher(x_hi, s_next, s)
        goal = target(x_lo, s)
    return ((student(x_hi, s_next) - goal) ** 2).sum(1).mean()


def ct_loss(student, target, x0, sigmas, generator):
    """Consistency training: no teacher. The two points share the data point and the
    noise draw, x_0 + sigma_n+1 z and x_0 + sigma_n z."""
    s, s_next, z = pair(x0, sigmas, generator)
    with torch.no_grad():
        goal = target(x0 + s.view(-1, 1) * z, s)
    return ((student(x0 + s_next.view(-1, 1) * z, s_next) - goal) ** 2).sum(1).mean()


def train(student, data, sigmas, steps, teacher=None, batch=512, lr=1e-3, mu=0.95, seed=0, report=()):
    """Adam with a cosine-decaying learning rate. data(n, generator) returns n clean examples.
    With a teacher this is consistency distillation, without one consistency training.
    Returns the target network, the one that is sampled from."""
    g = torch.Generator().manual_seed(seed)
    target = copy.deepcopy(student).requires_grad_(False)
    opt = torch.optim.Adam(student.parameters(), lr=lr)
    running = 0.0
    for k in range(1, steps + 1):
        for group in opt.param_groups:
            group["lr"] = lr * 0.5 * (1 + math.cos(math.pi * k / steps))
        x0 = data(batch, g)
        loss = cd_loss(student, target, teacher, x0, sigmas, g) if teacher else ct_loss(student, target, x0, sigmas, g)
        opt.zero_grad()
        loss.backward()
        opt.step()
        ema_update(target, student, mu)
        running += loss.item()
        if k in report:
            print(f"  step {k}: mean loss over the last {k - max([r for r in report if r < k], default=0)} steps "
                  f"{running / (k - max([r for r in report if r < k], default=0)):.2e}")
            running = 0.0
    return target.eval()


@torch.no_grad()
def multistep(model, x_T, sigma_max, taus=(), generator=None):
    """Algorithm 1 of the paper: one jump from sigma_max, then for each tau re-noise the
    sample to level tau and jump again. The first call costs one network evaluation; each
    tau costs one more."""
    n = x_T.shape[0]
    x = model(x_T, torch.full((n,), float(sigma_max)))
    for tau in taus:
        z = torch.randn(x.shape, generator=generator)
        x = model(x + math.sqrt(tau**2 - model.sigma_min**2) * z, torch.full((n,), float(tau)))
    return x


def to_json_layers(model):
    """The network's weights as nested lists, for the drawings in the browser."""
    return [{"w": m.weight.detach().double().tolist(), "b": m.bias.detach().double().tolist()}
            for m in model.net if isinstance(m, nn.Linear)]
