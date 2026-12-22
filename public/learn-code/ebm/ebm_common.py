"""Two crescents whose density is known, a small energy network, and the chains that sample from it."""
import math

import numpy as np
import torch
from torch import nn

torch.set_num_threads(1)
torch.set_flush_denormal(True)
SD, UPPER, HALF = 0.12, 0.7, 3.0                                    # blur, share of the upper crescent, half-width of the square
LIFT = 0.25                                                         # each arc is moved this far from the other; negative: closer


def crescents(n, rng):
    """n points: 70% on an upper arc, 30% on a lower arc, each blurred by a normal of standard deviation SD."""
    a, up = rng.uniform(0, math.pi, n), rng.random(n) < UPPER
    x = np.where(up, np.cos(a) - 0.5, 0.5 - np.cos(a))
    y = np.where(up, np.sin(a) + LIFT, -LIFT - np.sin(a))
    return np.stack([x, y], 1) + SD * rng.standard_normal((n, 2))


def each_crescent(X, m=400):
    """The density of the upper crescent alone and of the lower one alone, each integrating to 1."""
    a = (np.arange(m) + 0.5) * math.pi / m
    arc = np.stack([np.cos(a) - 0.5, np.sin(a) + LIFT], 1)
    bumps = lambda q, c: np.exp(-0.5 * ((q[:, None] - c[None]) ** 2).sum(-1) / SD ** 2).mean(1)
    blocks = np.array_split(X, max(1, len(X) // 2000))
    return [np.concatenate([bumps(q, c) for q in blocks]) / (2 * math.pi * SD ** 2) for c in (arc, -arc)]


def upper_share(points):
    up, low = each_crescent(np.asarray(points, dtype=float))
    return (up > low).mean()


def grid(cells):
    """Cell centres of the square [-3, 3]^2, and the area of one cell."""
    g = (np.arange(cells) + 0.5) * 2 * HALF / cells - HALF
    return np.stack(np.meshgrid(g, g), -1).reshape(-1, 2), (2 * HALF / cells) ** 2


class Energy(nn.Module):
    """E(x) = network(x) + |x|^2 / 8. The network grows at most like |x|, so exp(-E) has a finite integral."""

    def __init__(self, hidden=64):
        super().__init__()
        self.a, self.b, self.c = nn.Linear(2, hidden), nn.Linear(hidden, hidden), nn.Linear(hidden, 1)

    def forward(self, x):
        silu = nn.functional.silu
        return self.c(silu(self.b(silu(self.a(x)))))[:, 0] + (x ** 2).sum(1) / 8

    @torch.no_grad()
    def with_slope(self, x):
        """E(x) and dE/dx written out by hand: what autograd returns, several times faster."""
        u = self.a(x)
        s = torch.sigmoid(u)
        h = u * s
        v = self.b(h)
        r = torch.sigmoid(v)
        k = v * r
        slope = ((self.c.weight * (r + k * (1 - r))) @ self.b.weight * (s + h * (1 - s))) @ self.a.weight + x / 4
        return self.c(k)[:, 0] + (x ** 2).sum(1) / 8, slope


def noise(n):
    """Starting points spread evenly over [-2, 2]^2."""
    return torch.rand(n, 2) * 4 - 2


def langevin(energy, x, steps, eta=0.01):
    """Langevin steps x - eta/2 dE/dx + sqrt(eta) z, each accepted or refused by the Metropolis rule."""
    e, g = energy.with_slope(x)
    for _ in range(steps):
        y = x - eta / 2 * g + math.sqrt(eta) * torch.randn_like(x)
        ey, gy = energy.with_slope(y)
        log_ratio = e - ey + (((y - x + eta / 2 * g) ** 2).sum(1) - ((x - y + eta / 2 * gy) ** 2).sum(1)) / (2 * eta)
        ok = torch.rand(len(x)).log() < log_ratio
        x, g, e = torch.where(ok[:, None], y, x), torch.where(ok[:, None], gy, g), torch.where(ok, ey, e)
    return x


def score_on_grid(energy, cells=200):
    """log Z, KL(truth || model) in nats and the upper crescent's share of the model, by sums over the grid."""
    G, area = grid(cells)
    up, low = each_crescent(G)
    truth = UPPER * up + (1 - UPPER) * low
    with torch.no_grad():
        minus_e = -energy(torch.tensor(G, dtype=torch.float32)).double().numpy()
    log_Z = np.logaddexp.reduce(minus_e) + math.log(area)
    log_p = minus_e - log_Z
    kl = (truth * (np.log(truth + 1e-300) - log_p)).sum() * area
    return log_Z, kl, np.exp(log_p)[up > low].sum() * area
