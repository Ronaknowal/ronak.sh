"""Score-based generative modelling with SDEs, on tensors: the VE and VP forward SDEs,
a time-conditional score network, the denoising score matching loss, and three ways
to sample (reverse-time SDE, predictor-corrector, probability-flow ODE), plus the
likelihood of a point through the ODE.

Time runs from t = 0 (data) to t = 1 (noise), as in Song et al. (2021). Every SDE
has the form dx = f(x, t) dt + g(t) dW, and its kernel x(t) | x(0) is
N(scale(t) x(0), std(t)^2 I).
"""
import math

import numpy as np
import torch
from torch import nn
from scipy.integrate import solve_ivp


class VE:
    """dx = sqrt(d[sigma^2]/dt) dW with sigma(t) = sigma_min (sigma_max / sigma_min)^t."""

    def __init__(self, sigma_min=0.01, sigma_max=4.0):
        self.sigma_min, self.sigma_max = sigma_min, sigma_max
        self.log_ratio = math.log(sigma_max / sigma_min)

    def sigma(self, t):
        return self.sigma_min * (self.sigma_max / self.sigma_min) ** t

    def f(self, x, t):
        return torch.zeros_like(x)

    def g(self, t):
        return self.sigma(t) * math.sqrt(2 * self.log_ratio)

    def scale(self, t):
        return torch.ones_like(t)

    def std(self, t):
        return (self.sigma(t) ** 2 - self.sigma_min ** 2).sqrt()

    def prior(self, shape, generator=None):
        return self.sigma_max * torch.randn(shape, generator=generator, dtype=torch.float64)

    def prior_logp(self, x):
        d = x.shape[1]
        return -0.5 * (x ** 2).sum(1) / self.sigma_max ** 2 - 0.5 * d * math.log(2 * math.pi * self.sigma_max ** 2)


class VP:
    """dx = -beta(t) x / 2 dt + sqrt(beta(t)) dW with beta(t) = beta_min + t (beta_max - beta_min)."""

    def __init__(self, beta_min=0.1, beta_max=20.0):
        self.beta_min, self.beta_max = beta_min, beta_max

    def beta(self, t):
        return self.beta_min + t * (self.beta_max - self.beta_min)

    def integral(self, t):
        return self.beta_min * t + 0.5 * (self.beta_max - self.beta_min) * t ** 2

    def f(self, x, t):
        return -0.5 * self.beta(t) * x

    def g(self, t):
        return math.sqrt(self.beta(t))

    def scale(self, t):
        return torch.exp(-0.5 * self.integral(t))

    def std(self, t):
        return (1 - torch.exp(-self.integral(t))).sqrt()

    def prior(self, shape, generator=None):
        return torch.randn(shape, generator=generator, dtype=torch.float64)

    def prior_logp(self, x):
        d = x.shape[1]
        return -0.5 * (x ** 2).sum(1) - 0.5 * d * math.log(2 * math.pi)


class ScoreNet(nn.Module):
    """s_theta(x, t). The network outputs a noise guess eps_hat, and the score is
    -eps_hat / std(t), the relation the DDPM lesson derived for every noise level."""

    def __init__(self, sde, dim, hidden=128, depth=3, n_freq=8):
        super().__init__()
        self.sde, self.n_freq = sde, n_freq
        sizes = [dim + 2 * n_freq] + [hidden] * depth
        layers = []
        for a, b in zip(sizes[:-1], sizes[1:]):
            layers += [nn.Linear(a, b), nn.SiLU()]
        self.net = nn.Sequential(*layers, nn.Linear(hidden, dim))

    def features(self, t):
        freq = torch.exp(-math.log(1000.0) * torch.arange(self.n_freq, dtype=torch.float32) / self.n_freq)
        angle = 1000.0 * t.float().view(-1, 1) * freq
        return torch.cat([angle.sin(), angle.cos()], dim=1)

    def eps(self, x, t):
        return self.net(torch.cat([x.float(), self.features(t)], dim=1)).to(x.dtype)

    def forward(self, x, t):
        return -self.eps(x, t) / self.sde.std(t).view(-1, 1).to(x.dtype)


def dsm_loss(model, x0, eps_t=1e-5, generator=None):
    """Song et al.'s eq. 7 with lambda(t) = std(t)^2: E || std s_theta(x(t), t) + z ||^2,
    t uniform on (eps_t, 1], x(t) = scale x(0) + std z. Averaged over dimensions."""
    t = eps_t + (1 - eps_t) * torch.rand(x0.shape[0], generator=generator, dtype=torch.float64)
    z = torch.randn(x0.shape, generator=generator, dtype=torch.float64)
    scale, std = model.sde.scale(t).view(-1, 1), model.sde.std(t).view(-1, 1)
    xt = scale * x0 + std * z
    return ((model.eps(xt, t).double() - z) ** 2).mean()


def train(model, data, steps, batch=256, lr=1e-3, seed=0, report=None):
    """Adam on the denoising score matching loss; returns the mean loss over each report window."""
    generator = torch.Generator().manual_seed(seed)
    optimiser = torch.optim.Adam(model.parameters(), lr=lr)
    data = torch.as_tensor(data, dtype=torch.float64)
    running, out = 0.0, []
    for step in range(1, steps + 1):
        index = torch.randint(0, data.shape[0], (batch,), generator=generator)
        loss = dsm_loss(model, data[index], generator=generator)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        running += loss.item()
        if report and step % report == 0:
            out.append((step, running / report))
            running = 0.0
    return out


# ---------------------------------------------------------------- sampling

@torch.no_grad()
def reverse_sde(model, x, n, generator=None, corrector_steps=0, r=0.16, t_end=1e-3):
    """Euler-Maruyama on dx = [f - g^2 s] dt + g dW from t = 1 to t_end (the predictor),
    each step followed by `corrector_steps` Langevin steps (the corrector). The last
    step adds no noise."""
    ts = torch.linspace(1.0, t_end, n + 1, dtype=torch.float64)
    sde = model.sde
    for i in range(n):
        t, h = ts[i], float(ts[i] - ts[i + 1])
        tv = t.repeat(x.shape[0])
        x = x - (sde.f(x, float(t)) - sde.g(float(t)) ** 2 * model(x, tv)) * h
        if i == n - 1:
            break
        x = x + sde.g(float(t)) * math.sqrt(h) * torch.randn(x.shape, generator=generator, dtype=x.dtype)
        tv = ts[i + 1].repeat(x.shape[0])
        for _ in range(corrector_steps):
            s = model(x, tv)
            z = torch.randn(x.shape, generator=generator, dtype=x.dtype)
            eps = 2 * (r * z.flatten(1).norm(dim=1).mean() / s.flatten(1).norm(dim=1).mean()) ** 2
            x = x + eps * s + (2 * eps).sqrt() * z
    return x


def flow_drift(model, x, t):
    """The probability-flow ODE's velocity f - g^2 s / 2."""
    tv = torch.full((x.shape[0],), t, dtype=torch.float64)
    return model.sde.f(x, t) - 0.5 * model.sde.g(t) ** 2 * model(x, tv)


@torch.no_grad()
def flow_ode(model, x, rtol=1e-5, atol=1e-5, t_end=1e-3):
    """Integrate the probability-flow ODE from t = 1 to t_end with scipy's RK45.
    Returns the samples and the number of network evaluations."""
    shape = x.shape

    def velocity(t, y):
        return flow_drift(model, torch.from_numpy(y).view(shape), t).flatten().numpy()

    out = solve_ivp(velocity, (1.0, t_end), x.flatten().numpy(), method='RK45', rtol=rtol, atol=atol)
    return torch.from_numpy(out.y[:, -1]).view(shape), out.nfev


def log_likelihood(model, x0, rtol=1e-5, atol=1e-5, t_start=1e-3):
    """log p_0(x0) by the instantaneous change of variables: integrate the ODE and the
    divergence of its velocity from t_start to 1 together, then
    log p_0(x0) = log p_1(x(1)) + integral of div(velocity) dt.
    The divergence is the exact trace of the Jacobian (one backward pass per dimension)."""
    n, d = x0.shape

    def joint(t, y):
        x = torch.from_numpy(y[:n * d]).view(n, d).requires_grad_(True)
        with torch.enable_grad():
            v = flow_drift(model, x, t)
            div = torch.zeros(n, dtype=torch.float64)
            for j in range(d):
                div += torch.autograd.grad(v[:, j].sum(), x, retain_graph=j < d - 1)[0][:, j]
        return np.concatenate([v.detach().flatten().numpy(), div.numpy()])

    y0 = np.concatenate([x0.flatten().numpy(), np.zeros(n)])
    out = solve_ivp(joint, (t_start, 1.0), y0, method='RK45', rtol=rtol, atol=atol)
    x1 = torch.from_numpy(out.y[:n * d, -1]).view(n, d)
    return model.sde.prior_logp(x1) + torch.from_numpy(out.y[n * d:, -1]), out.nfev
