"""Shared parts of the ring programmes: data, coverage counts, networks and one GAN step.

The data are a ring of eight round Gaussian bumps (modes): centres on a circle of radius 2,
standard deviation 0.05 in each direction, each mode equally likely. Every remedy is written
here with tensor operations and autograd; nothing comes from a GAN library.
"""
import math

import numpy as np
import torch
import torch.nn.functional as F

K, RADIUS, SD = 8, 2.0, 0.05
CENTRES = np.array([[RADIUS * math.cos(2 * math.pi * i / K), RADIUS * math.sin(2 * math.pi * i / K)]
                    for i in range(K)])
NEAR = 3 * SD            # a sample within 3 standard deviations of a centre is a good sample
MIN_SHARE = 0.01         # a mode counts as covered when at least 1% of all samples are good samples there
Z_DIM, HIDDEN, BATCH = 16, 128, 128


def sample_ring(n, rng):
    """n points from the ring; rng is a numpy Generator."""
    modes = rng.integers(0, K, n)
    return CENTRES[modes] + SD * rng.standard_normal((n, 2))


def coverage(samples):
    """Counts for one set of samples (numpy array n x 2).

    Each sample is assigned to its nearest centre. It is good if it lies within NEAR of it.
    good_share  share of samples that are good (the fidelity side of the ledger)
    per_mode    good samples at each mode
    covered     modes with at least MIN_SHARE of all samples (the coverage side)
    """
    dist = np.linalg.norm(samples[:, None, :] - CENTRES[None, :, :], axis=2)
    nearest, gap = dist.argmin(1), dist.min(1)
    good = gap < NEAR
    per_mode = np.bincount(nearest[good], minlength=K)
    covered = int((per_mode >= MIN_SHARE * len(samples)).sum())
    return {"good_share": float(good.mean()), "per_mode": per_mode.tolist(), "covered": covered}


def knn_fidelity_coverage(real, fake, k=3):
    """Improved precision (fidelity) and recall (coverage) of Kynkaanniemi et al. (2019)."""
    def radii(a):
        d = np.linalg.norm(a[:, None] - a[None], axis=2)
        return np.sort(d, axis=1)[:, k]          # column 0 is the point itself
    r_real, r_fake = radii(real), radii(fake)
    d = np.linalg.norm(fake[:, None] - real[None], axis=2)      # fake x real distances
    fidelity = np.mean((d <= r_real[None, :]).any(1))
    cover = np.mean((d.T <= r_fake[None, :]).any(1))
    return fidelity, cover


class Generator(torch.nn.Module):
    """Noise z (16 numbers) -> two hidden ReLU layers of 128 -> a point (x, y)."""

    def __init__(self):
        super().__init__()
        self.net = torch.nn.Sequential(torch.nn.Linear(Z_DIM, HIDDEN), torch.nn.ReLU(),
                                       torch.nn.Linear(HIDDEN, HIDDEN), torch.nn.ReLU(),
                                       torch.nn.Linear(HIDDEN, 2))

    def forward(self, z):
        return self.net(z)


class Discriminator(torch.nn.Module):
    """A point -> one hidden ReLU layer of 128 features -> a logit (the number before the sigmoid).

    spectral: divide each weight matrix by its largest singular value, estimated by one
              power-iteration step per call (Miyato et al., 2018).
    minibatch: append Salimans et al.'s (2016) minibatch features to the hidden features:
              how close each sample's projected features are to the other samples' in its batch.
    """

    def __init__(self, spectral=False, minibatch=False, kernels=8, kernel_dim=4):
        super().__init__()
        self.spectral, self.minibatch = spectral, minibatch
        self.w1 = torch.nn.Parameter(torch.empty(HIDDEN, 2))
        self.b1 = torch.nn.Parameter(torch.zeros(HIDDEN))
        extra = kernels if minibatch else 0
        self.w2 = torch.nn.Parameter(torch.empty(1, HIDDEN + extra))
        self.b2 = torch.nn.Parameter(torch.zeros(1))
        torch.nn.init.kaiming_uniform_(self.w1, a=math.sqrt(5))
        torch.nn.init.kaiming_uniform_(self.w2, a=math.sqrt(5))
        if minibatch:
            self.kernels, self.kernel_dim = kernels, kernel_dim
            self.T = torch.nn.Parameter(0.1 * torch.randn(HIDDEN, kernels * kernel_dim))
        if spectral:   # one remembered left singular vector per weight matrix
            self.register_buffer("u1", F.normalize(torch.randn(HIDDEN), dim=0))
            self.register_buffer("u2", F.normalize(torch.randn(1), dim=0))

    def weight(self, w, name):
        if not self.spectral:
            return w
        u = getattr(self, name)
        with torch.no_grad():                  # one power-iteration step, reusing last step's u
            v = F.normalize(w.t() @ u, dim=0)
            u = F.normalize(w @ v, dim=0)
            if self.training:
                getattr(self, name).copy_(u)
        sigma = u @ w @ v                      # estimate of the largest singular value of w
        return w / sigma

    def features(self, x, params=None):
        w1, b1 = (self.w1, self.b1) if params is None else params[:2]
        return F.relu(F.linear(x / 4.0, self.weight(w1, "u1"), b1))   # inputs scaled to about [-0.5, 0.5]

    def forward(self, x, params=None):
        p = [self.w1, self.b1, self.w2, self.b2] if params is None else params
        h = self.features(x, p)
        if self.minibatch:
            m = (h @ self.T).view(-1, self.kernels, self.kernel_dim).transpose(0, 1)  # B x n x C
            l1 = torch.cdist(m, m, p=1)                                          # B x n x n L1 distances
            closeness = torch.exp(-l1).sum(2).t() - 1.0                          # n x B, leaving out each sample itself
            h = torch.cat([h, closeness], 1)
        return F.linear(h, self.weight(p[2], "u2"), p[3])


def d_loss(D, real, fake, params=None):
    """Binary cross-entropy: real points labelled 1, generated points 0 (written with softplus)."""
    return F.softplus(-D(real, params)).mean() + F.softplus(D(fake, params)).mean()


def r1_penalty(D, real):
    """gamma/2 * E ||grad_x logit(x)||^2 on real points (Mescheder et al., 2018), without gamma/2."""
    real = real.detach().requires_grad_(True)
    grad, = torch.autograd.grad(D(real).sum(), real, create_graph=True)
    return grad.pow(2).sum(1).mean()


def unrolled_logits(D, opt_d, real, fake, steps):
    """The discriminator's logits on `fake` after `steps` look-ahead Adam steps (Metz et al., 2017).

    The look-ahead steps start from the real discriminator's weights and Adam state and are kept
    in the autograd graph, so the generator's gradient includes how the discriminator would react.
    The real discriminator is not changed here."""
    params = [D.w1, D.b1, D.w2, D.b2]
    group = opt_d.param_groups[0]
    lr, (b1, b2), eps = group["lr"], group["betas"], group["eps"]
    state = [opt_d.state.get(p, {}) for p in params]
    m = [s["exp_avg"].clone() if s else torch.zeros_like(p) for s, p in zip(state, params)]
    v = [s["exp_avg_sq"].clone() if s else torch.zeros_like(p) for s, p in zip(state, params)]
    t0 = int(state[0]["step"]) if state[0] else 0
    for k in range(1, steps + 1):
        grads = torch.autograd.grad(d_loss(D, real, fake, params), params, create_graph=True)
        t = t0 + k
        m = [b1 * mi + (1 - b1) * g for mi, g in zip(m, grads)]
        v = [b2 * vi + (1 - b2) * g * g for vi, g in zip(v, grads)]
        params = [p - lr * (mi / (1 - b1 ** t)) / ((vi / (1 - b2 ** t)).sqrt() + eps)
                  for p, mi, vi in zip(params, m, v)]
    return D(fake, params)


class GAN:
    """One generator and one discriminator with their optimizers and a chosen remedy.

    method: "plain", "unrolled", "minibatch", "r1", "spectral" or "two-rates".
    """

    def __init__(self, method="plain", seed=0, lr=1e-3, d_lr=None, gamma=1.0, unroll=5, sampler=None):
        torch.manual_seed(seed)
        self.method, self.gamma, self.unroll = method, gamma, unroll
        self.sampler = sampler or sample_ring          # sampler(n, rng) -> n x 2 real points
        self.G = Generator()
        self.D = Discriminator(spectral=method == "spectral", minibatch=method == "minibatch")
        self.opt_g = torch.optim.Adam(self.G.parameters(), lr=lr, betas=(0.5, 0.999))
        self.opt_d = torch.optim.Adam(self.D.parameters(), lr=d_lr or lr, betas=(0.5, 0.999))
        self.rng = np.random.default_rng(1000 + seed)

    def noise(self, n):
        return torch.tensor(self.rng.standard_normal((n, Z_DIM)), dtype=torch.float32)

    def step(self):
        real = torch.tensor(self.sampler(BATCH, self.rng), dtype=torch.float32)
        fake = self.G(self.noise(BATCH)).detach()
        self.opt_d.zero_grad()
        loss_d = d_loss(self.D, real, fake)
        if self.method == "r1":
            loss_d = loss_d + 0.5 * self.gamma * r1_penalty(self.D, real)
        loss_d.backward()
        self.opt_d.step()

        self.opt_g.zero_grad()
        fake = self.G(self.noise(BATCH))
        if self.method == "unrolled":
            logits = unrolled_logits(self.D, self.opt_d, real, fake, self.unroll)
        else:
            logits = self.D(fake)
        loss_g = F.softplus(-logits).mean()          # non-saturating loss -log D(G(z))
        loss_g.backward()
        self.opt_g.step()
        return float(loss_d), float(loss_g)

    @torch.no_grad()
    def samples(self, z):
        return self.G(z).numpy()

    @torch.no_grad()
    def d_grid(self, xs):
        """Discriminator probability D(x) = sigmoid(logit) on a grid of points (minibatch-free models only)."""
        self.D.eval()
        out = torch.sigmoid(self.D(torch.tensor(xs, dtype=torch.float32))).squeeze(1).numpy()
        self.D.train()
        return out
