"""DDIM on top of the DDPM lesson's code: the same schedule and the same trained
noise predictor, sampled with the generalised step of Song, Meng and Ermon (2021).

Steps are numbered as in ddpm_core.py: t = 1, ..., T, with alpha_bar[0] = 1 for
the clean data. A sampling run visits a short list of steps tau_S > ... > tau_1
and finishes at step 0.
"""
import json
import math

import torch

from ddpm_core import EpsNet


def timesteps(T, S, spacing="even"):
    """The S steps a sampler visits, from last to first.

    even:     T, T - T/S, ..., T/S (rounded), so the run starts at step T
    leading:  1 + k * (T // S) for k = S-1, ..., 0, the spacing of the DDIM paper's code
    """
    if spacing == "even":
        return [round(T - k * T / S) for k in range(S)]
    if spacing == "leading":
        return [1 + k * (T // S) for k in range(S - 1, -1, -1)]
    raise ValueError(spacing)


def sigma(ab_t, ab_prev, eta):
    """sigma_t(eta) = eta * sqrt((1 - ab_prev) / (1 - ab_t)) * sqrt(1 - ab_t / ab_prev).

    eta = 1 is DDPM's reverse step with sigma^2 = beta_tilde; eta = 0 adds no noise."""
    return eta * math.sqrt((1 - ab_prev) / (1 - ab_t) * (1 - ab_t / ab_prev))


def ddim_step(x_t, eps_hat, ab_t, ab_prev, sd, z=None):
    """One step from x_t to x_prev: re-noise the guessed x_0 to the earlier noise level.

    x_prev = sqrt(ab_prev) * x0_hat + sqrt(1 - ab_prev - sd^2) * eps_hat + sd * z
    """
    x0_hat = (x_t - math.sqrt(1 - ab_t) * eps_hat) / math.sqrt(ab_t)
    x_prev = math.sqrt(ab_prev) * x0_hat + math.sqrt(1 - ab_prev - sd**2) * eps_hat
    if sd > 0:
        x_prev = x_prev + sd * z
    return x_prev, x0_hat


@torch.no_grad()
def ddim_sample(model, sched, x_T, steps, eta=0.0, generator=None, keep=False):
    """Run the generalised sampler from x_T over the steps `steps` (from timesteps()).

    eta = 0 is DDIM; eta = 1 with steps = all T steps is DDPM ancestral sampling with
    sigma^2 = beta_tilde. keep=True also returns the state after every step."""
    x, path = x_T, [x_T]
    n = x.shape[0]
    for i, t in enumerate(steps):
        prev = steps[i + 1] if i + 1 < len(steps) else 0
        ab_t, ab_prev = float(sched.alpha_bar[t]), float(sched.alpha_bar[prev])
        sd = sigma(ab_t, ab_prev, eta) if prev > 0 else 0.0
        eps_hat = model(x, torch.full((n,), t, dtype=torch.long))
        z = torch.randn(x.shape, generator=generator) if sd > 0 else None
        x, _ = ddim_step(x, eps_hat, ab_t, ab_prev, sd, z)
        if keep:
            path.append(x)
    return (x, path) if keep else x


@torch.no_grad()
def ddim_invert(model, sched, x0, steps):
    """Run the deterministic step the other way, from x_0 up to the last step in `steps`.

    Each step uses the network's noise guess at the current, lower noise level: the
    approximation that makes encoding exact only in the limit of many steps."""
    up = [0] + sorted(steps)
    x, n = x0, x0.shape[0]
    for lo, hi in zip(up[:-1], up[1:]):
        ab_lo, ab_hi = float(sched.alpha_bar[lo]), float(sched.alpha_bar[hi])
        eps_hat = model(x, torch.full((n,), max(lo, 1), dtype=torch.long))
        x0_hat = (x - math.sqrt(1 - ab_lo) * eps_hat) / math.sqrt(ab_lo)
        x = math.sqrt(ab_hi) * x0_hat + math.sqrt(1 - ab_hi) * eps_hat
    return x


def slerp(a, b, u):
    """Spherical interpolation between two noise vectors (rows), 0 <= u <= 1."""
    cos = (a * b).sum(-1, keepdim=True) / (a.norm(dim=-1, keepdim=True) * b.norm(dim=-1, keepdim=True))
    theta = torch.arccos(cos.clamp(-1, 1))
    return (torch.sin((1 - u) * theta) * a + torch.sin(u * theta) * b) / torch.sin(theta)


def load_eps_net(path, dim, hidden, depth):
    """A noise predictor saved by the DDPM lesson's programmes (ddpm_core.to_json_layers)."""
    saved = json.load(open(path))
    model = EpsNet(dim=dim, T=saved["T"], hidden=hidden, depth=depth, n_freq=saved["n_freq"])
    linears = [m for m in model.net if isinstance(m, torch.nn.Linear)]
    for layer, w in zip(linears, saved["layers"]):
        layer.weight.data = torch.tensor(w["w"], dtype=torch.float32)
        layer.bias.data = torch.tensor(w["b"], dtype=torch.float32)
    return model.eval()
