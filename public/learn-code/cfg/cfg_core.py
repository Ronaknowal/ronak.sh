"""Classifier-free guidance on top of the DDPM and DDIM lessons' code.

One network eps_theta(x_t, t, c) serves two models: the class-conditional one
(c = 0, ..., K-1) and the unconditional one (c = NULL, written K here). Training
replaces the label by NULL with probability p_uncond. Sampling asks the network
twice per step, once with the label and once with NULL, and combines the two
predictions:

    eps_guided = eps(x_t, t, NULL) + s * (eps(x_t, t, c) - eps(x_t, t, NULL))

s = 0 is the unconditional model, s = 1 the conditional model, s > 1 guidance.
(Ho and Salimans write w = s - 1.) Steps are numbered as in ddpm_core.py.
"""
import math

import torch
from torch import nn

from ddim_core import sigma
from ddpm_core import report_gap, time_features


class CondEpsNet(nn.Module):
    """eps_theta(x_t, t, c): the DDPM lesson's network with the label as one more input.

    The label is a one-hot vector with K + 1 slots; the last slot is the null label."""

    def __init__(self, dim, T, n_classes, hidden=128, depth=3, n_freq=8):
        super().__init__()
        self.T, self.n_freq, self.K = T, n_freq, n_classes
        sizes = [dim + 2 * n_freq + n_classes + 1] + [hidden] * depth
        layers = []
        for a, b in zip(sizes[:-1], sizes[1:]):
            layers += [nn.Linear(a, b), nn.SiLU()]
        self.net = nn.Sequential(*layers, nn.Linear(hidden, dim))

    def forward(self, x, t, c):
        onehot = nn.functional.one_hot(c, self.K + 1).float()
        return self.net(torch.cat([x, time_features(t, self.T, self.n_freq), onehot], dim=1))


def drop_labels(c, p_uncond, K, generator=None):
    """Replace each label by the null label K with probability p_uncond."""
    drop = torch.rand(c.shape, generator=generator) < p_uncond
    return torch.where(drop, torch.full_like(c, K), c)


def loss_cfg(model, sched, x0, c, p_uncond, generator=None):
    """L_simple with the label dropped at random: one loss trains both models."""
    c = drop_labels(c, p_uncond, model.K, generator)
    t = torch.randint(1, sched.T + 1, (x0.shape[0],), generator=generator)
    eps = torch.randn(x0.shape, generator=generator)
    return ((eps - model(sched.q_sample(x0, t, eps), t, c)) ** 2).mean()


def train_cfg(model, sched, data, labels, steps, p_uncond=0.2, batch=256, lr=1e-3, seed=0, report=()):
    """Adam on the dropped-label loss, with the same cosine decay as ddpm_core.train."""
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    running = 0.0
    for k in range(1, steps + 1):
        for group in opt.param_groups:
            group["lr"] = lr * 0.5 * (1 + math.cos(math.pi * k / steps))
        idx = torch.randint(0, data.shape[0], (batch,), generator=g)
        loss = loss_cfg(model, sched, data[idx], labels[idx], p_uncond, generator=g)
        opt.zero_grad()
        loss.backward()
        opt.step()
        running += loss.item()
        if k in report:
            print(f"step {k}: mean loss over the last {report_gap(report, k)} steps {running / report_gap(report, k):.4f}")
            running = 0.0
    return model


def guided(model, c, s):
    """The guided noise prediction as a function eps(x, t), so any sampler can use it.

    Both predictions come from one batched call: the rows are stacked, run once, split."""
    def eps(x, t):
        n = x.shape[0]
        null = torch.full((n,), model.K, dtype=torch.long)
        both = model(torch.cat([x, x]), torch.cat([t, t]), torch.cat([c, null]))
        e_c, e_null = both[:n], both[n:]
        return e_null + s * (e_c - e_null)
    return eps


def dynamic_threshold(x0_hat, p=0.995):
    """Imagen's dynamic thresholding: per sample, r = the p-quantile of |x0_hat|;
    if r > 1, clip to [-r, r] and divide by r, so the guess lies in [-1, 1]."""
    r = torch.quantile(x0_hat.abs(), p, dim=1, keepdim=True).clamp(min=1.0)
    return x0_hat.clamp(-r, r) / r


def rescale(e_guided, e_cond, phi):
    """Lin et al.'s guidance rescale on noise predictions, as in diffusers' rescale_noise_cfg:
    match the per-sample standard deviation of the conditional prediction, mixed by phi."""
    scaled = e_guided * (e_cond.std(dim=1, keepdim=True) / e_guided.std(dim=1, keepdim=True))
    return phi * scaled + (1 - phi) * e_guided


@torch.no_grad()
def guided_sample(model, sched, x_T, c, s, steps, eta=0.0, fix=None, phi=0.0, generator=None):
    """DDIM (eta = 0) or DDPM-style (eta = 1) sampling with classifier-free guidance.

    fix: None, "clip" (clip the guessed x_0 to [-1, 1]) or "dynamic" (dynamic_threshold).
    After a fix, the noise is read back from the fixed guess, so that the step stays
    consistent: eps = (x_t - sqrt(ab_t) x0) / sqrt(1 - ab_t).
    phi > 0 applies guidance rescale to the guided prediction."""
    x, n = x_T, x_T.shape[0]
    null = torch.full((n,), model.K, dtype=torch.long)
    for i, t in enumerate(steps):
        prev = steps[i + 1] if i + 1 < len(steps) else 0
        ab_t, ab_prev = float(sched.alpha_bar[t]), float(sched.alpha_bar[prev])
        tt = torch.full((n,), t, dtype=torch.long)
        both = model(torch.cat([x, x]), torch.cat([tt, tt]), torch.cat([c, null]))
        e_c, e_null = both[:n], both[n:]
        eps = e_null + s * (e_c - e_null)
        if phi > 0:
            eps = rescale(eps, e_c, phi)
        x0 = (x - math.sqrt(1 - ab_t) * eps) / math.sqrt(ab_t)
        if fix is not None:
            x0 = x0.clamp(-1, 1) if fix == "clip" else dynamic_threshold(x0)
            eps = (x - math.sqrt(ab_t) * x0) / math.sqrt(1 - ab_t)
        sd = sigma(ab_t, ab_prev, eta) if prev > 0 else 0.0
        x = math.sqrt(ab_prev) * x0 + math.sqrt(1 - ab_prev - sd**2) * eps
        if sd > 0:
            x = x + sd * torch.randn(x.shape, generator=generator)
    return x
