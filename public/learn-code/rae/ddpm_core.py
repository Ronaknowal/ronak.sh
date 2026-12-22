"""The whole DDPM method on tensors: noise schedules, the forward shortcut,
the training loss and ancestral sampling.

Steps are numbered as in Ho et al. (2020): t = 1, ..., T. Every per-step array
has T + 1 entries and entry t belongs to step t; entry 0 is the clean data,
so alpha_bar[0] = 1 and beta[0] = 0.
"""
import math

import torch
from torch import nn


def linear_betas(T=1000, beta_1=1e-4, beta_T=0.02):
    """Ho et al.: beta grows linearly from beta_1 to beta_T."""
    return torch.linspace(beta_1, beta_T, T, dtype=torch.float64)


def cosine_betas(T=1000, s=0.008, max_beta=0.999):
    """Nichol and Dhariwal: alpha_bar follows a squared cosine; beta is capped."""
    u = torch.arange(T + 1, dtype=torch.float64) / T
    f = torch.cos((u + s) / (1 + s) * math.pi / 2) ** 2
    alpha_bar = f / f[0]
    return (1 - alpha_bar[1:] / alpha_bar[:-1]).clamp(max=max_beta)


class Schedule:
    def __init__(self, betas):
        self.T = len(betas)
        self.beta = torch.cat([torch.zeros(1, dtype=betas.dtype), betas])
        self.alpha = 1 - self.beta
        self.alpha_bar = torch.cumprod(self.alpha, 0)
        # variance of q(x_{t-1} | x_t, x_0), the reverse step when x_0 is known
        self.beta_tilde = torch.zeros_like(self.beta)
        self.beta_tilde[1:] = (1 - self.alpha_bar[:-1]) / (1 - self.alpha_bar[1:]) * self.beta[1:]

    def q_sample(self, x0, t, eps):
        """x_t = sqrt(alpha_bar_t) x_0 + sqrt(1 - alpha_bar_t) eps, one t per row."""
        ab = self.alpha_bar[t].to(x0.dtype).view(-1, *[1] * (x0.dim() - 1))
        return ab.sqrt() * x0 + (1 - ab).sqrt() * eps


def time_features(t, T, n=8):
    """Sines and cosines of the step number, so one network can serve every t."""
    freq = torch.exp(-math.log(1000.0) * torch.arange(n, dtype=torch.float32) / n)
    angle = t.float().view(-1, 1) * freq * (1000.0 / T)
    return torch.cat([angle.sin(), angle.cos()], dim=1)


class EpsNet(nn.Module):
    """A small network eps_theta(x_t, t) that guesses the noise in x_t."""

    def __init__(self, dim, T, hidden=128, depth=3, n_freq=8):
        super().__init__()
        self.T, self.n_freq = T, n_freq
        sizes = [dim + 2 * n_freq] + [hidden] * depth
        layers = []
        for a, b in zip(sizes[:-1], sizes[1:]):
            layers += [nn.Linear(a, b), nn.SiLU()]
        self.net = nn.Sequential(*layers, nn.Linear(hidden, dim))

    def forward(self, x, t):
        return self.net(torch.cat([x, time_features(t, self.T, self.n_freq)], dim=1))


def loss_simple(model, sched, x0, generator=None):
    """L_simple: pick a step and a noise draw per example, ask the network for the noise."""
    t = torch.randint(1, sched.T + 1, (x0.shape[0],), generator=generator)
    eps = torch.randn(x0.shape, generator=generator)
    x_t = sched.q_sample(x0, t, eps)
    return ((eps - model(x_t, t)) ** 2).mean()


def reverse_mean(sched, x_t, t, eps_hat):
    """mu_theta = (x_t - beta_t / sqrt(1 - alpha_bar_t) * eps_hat) / sqrt(alpha_t)."""
    b, a, ab = (float(v[t]) for v in (sched.beta, sched.alpha, sched.alpha_bar))
    return (x_t - b / math.sqrt(1 - ab) * eps_hat) / math.sqrt(a)


@torch.no_grad()
def sample(model, sched, n, dim, variance="beta", generator=None, keep=()):
    """Ancestral sampling: start from N(0, I) and take T reverse steps.

    variance: "beta" (sigma_t^2 = beta_t), "beta_tilde", or "none" (no fresh noise).
    keep: steps t whose state x_t is also returned, in a dict.
    """
    x = torch.randn(n, dim, generator=generator)
    saved = {sched.T: x.clone()} if sched.T in keep else {}
    for t in range(sched.T, 0, -1):
        eps_hat = model(x, torch.full((n,), t, dtype=torch.long))
        x = reverse_mean(sched, x, t, eps_hat)
        if t > 1 and variance != "none":
            var = sched.beta[t] if variance == "beta" else sched.beta_tilde[t]
            x = x + math.sqrt(float(var)) * torch.randn(n, dim, generator=generator)
        if t - 1 in keep:
            saved[t - 1] = x.clone()
    return x, saved


def train(model, sched, data, steps, batch=256, lr=1e-3, seed=0, report=()):
    """Adam on L_simple with mini-batches drawn from a fixed training set."""
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    lr_at = lambda k: lr * 0.5 * (1 + math.cos(math.pi * k / steps))  # cosine decay
    running = 0.0
    for k in range(1, steps + 1):
        for group in opt.param_groups:
            group["lr"] = lr_at(k)
        idx = torch.randint(0, data.shape[0], (batch,), generator=g)
        loss = loss_simple(model, sched, data[idx], generator=g)
        opt.zero_grad()
        loss.backward()
        opt.step()
        running += loss.item()
        if k in report:
            print(f"step {k}: mean L_simple over the last {report_gap(report, k)} steps {running / report_gap(report, k):.4f}")
            running = 0.0
    return model


def report_gap(report, k):
    earlier = [r for r in report if r < k]
    return k - (max(earlier) if earlier else 0)


def to_json_layers(model):
    """The network's weights as nested lists, for the drawings in the browser."""
    return [{"w": m.weight.detach().double().tolist(), "b": m.bias.detach().double().tolist()}
            for m in model.net if isinstance(m, nn.Linear)]
