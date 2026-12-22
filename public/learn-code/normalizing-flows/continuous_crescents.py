"""A continuous flow trained by exact likelihood on the crescents of train_plane.py.

dx/dt = f(x, t) runs from data at t = 0 to noise at t = 1; the log-density correction is the integral
of the trace of df/dx. In the plane the trace is cheap enough to compute exactly."""
import math
import time

import numpy as np
import torch
from torch import nn

from train_plane import crescents, true_log_density

torch.set_num_threads(1)


class Field(nn.Module):
    def __init__(self, hidden=32):
        super().__init__()
        self.a, self.b, self.c = nn.Linear(3, hidden), nn.Linear(hidden, hidden), nn.Linear(hidden, 2)
        nn.init.zeros_(self.c.weight)
        nn.init.zeros_(self.c.bias)

    def forward(self, x, t):
        """The velocity and the exact trace of its Jacobian, by carrying dx along with x."""
        h1 = torch.tanh(self.a(torch.cat([x, torch.full_like(x[:, :1], t)], dim=1)))
        h2 = torch.tanh(self.b(h1))
        J1 = (1 - h1 ** 2)[:, :, None] * self.a.weight[:, :2]       # d h1 / d x
        J2 = (1 - h2 ** 2)[:, :, None] * torch.einsum("ij,njk->nik", self.b.weight, J1)
        return self.c(h2), torch.einsum("ij,nji->n", self.c.weight, J2)


def solve(field, x, steps, start=0.0, end=1.0):
    """Fourth-order Runge-Kutta for x and the accumulated trace."""
    h, total = (end - start) / steps, torch.zeros(len(x), dtype=x.dtype)
    for i in range(steps):
        t = start + i * h
        v1, a1 = field(x, t)
        v2, a2 = field(x + h / 2 * v1, t + h / 2)
        v3, a3 = field(x + h / 2 * v2, t + h / 2)
        v4, a4 = field(x + h * v3, t + h)
        x, total = x + h / 6 * (v1 + 2 * v2 + 2 * v3 + v4), total + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4)
    return x, total


def log_prob(field, x, steps):
    z, total = solve(field, x, steps)
    return -0.5 * (z ** 2).sum(1) - math.log(2 * math.pi) + total


torch.manual_seed(0)
field, rng, start = Field(), np.random.default_rng(1), time.time()
opt = torch.optim.Adam(field.parameters(), lr=1e-2)
schedule = torch.optim.lr_scheduler.CosineAnnealingLR(opt, 2000)
for _ in range(2000):
    loss = -log_prob(field, torch.tensor(crescents(256, rng), dtype=torch.float32), 8).mean()
    opt.zero_grad()
    loss.backward()
    torch.nn.utils.clip_grad_norm_(field.parameters(), 10.0)
    opt.step()
    schedule.step()
field = field.double()
test = crescents(5000, np.random.default_rng(100))
X, truth = torch.tensor(test), true_log_density(test)
print(f"trained with 8 Runge-Kutta steps (32 network evaluations a pass), {sum(p.numel() for p in field.parameters())} weights, {time.time() - start:.0f} s")
with torch.no_grad():
    for steps in (4, 8, 16, 64):
        lp = log_prob(field, X, steps)
        back, _ = solve(field, solve(field, X, steps)[0], steps, 1.0, 0.0)
        print(f"  {steps:3d} steps: mean log density {lp.mean():.4f}, short of the truth by {truth.mean() - lp.mean():.4f}; x -> z -> x error {(back - X).abs().max():.1e}")
    for steps in (8, 64):
        g = (np.arange(400) + 0.5) * 6 / 400 - 3
        G = torch.tensor(np.stack(np.meshgrid(g, g), -1).reshape(-1, 2))
        print(f"  density summed over [-3, 3]^2, 400 x 400 cells, {steps} steps: {sum(log_prob(field, q, steps).exp().sum().item() for q in G.split(20_000)) * (6 / 400) ** 2:.5f}")
