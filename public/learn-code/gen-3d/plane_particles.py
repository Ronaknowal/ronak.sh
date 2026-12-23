"""One result or many? Score distillation in the plane, alone and with particles.

The data are the three labelled blobs of the guidance lesson and the critic is exact.
A "scene" is a point, and the renderer just shows it. `group` particles share one
estimate of the distribution of their own renders:
  group = 1   the renders are one point, so the estimate is the added noise itself: SDS
  group > 1   the exact score of the group's noised points: variational score distillation
Writes plane.json."""
import json
import math

import numpy as np
import torch

from cfg_core import guided_sample
from ddim_core import timesteps
from ddpm_core import Schedule, linear_betas
from mixture_2d import CENTRES, SD, draw

sched = Schedule(linear_betas(1000))
alpha_bar = sched.alpha_bar.float()
centres = torch.tensor(CENTRES, dtype=torch.float32)


def guess(z, ab, means, variance):
    """Best noise guess when the clean data are equal round normals around `means`."""
    v = ab * variance + 1 - ab
    m = ab.sqrt()[..., None] * means
    share = (-((z[..., None, :] - m) ** 2).sum(-1) / (2 * v)).softmax(-1)
    return (1 - ab).sqrt() * (z - (share[..., None] * m).sum(-2)) / v


def critic(z, ab, scale):
    """The guided guess for the class "top"."""
    top, anything = guess(z, ab, centres[:1], SD**2), guess(z, ab, centres, SD**2)
    return anything + scale * (top - anything)


def distil(group, scale, steps=3000, seed=0, total=256):
    torch.manual_seed(seed)
    runs = total // group
    x = 1.2 * torch.randn(runs, group, 2)
    x.requires_grad_()
    adam = torch.optim.Adam([x], lr=0.02)
    for step in range(steps):
        for g in adam.param_groups:
            g["lr"] = 0.02 * (0.5 * (1 + math.cos(math.pi * step / steps)) + 0.01)
        ab = alpha_bar[torch.randint(20, 981, (runs, group, 1))]
        eps = torch.randn_like(x)
        with torch.no_grad():
            z = ab.sqrt() * x + (1 - ab).sqrt() * eps
            own = guess(z, ab, x[:, None], 0.0)              # exact for the group's points
            x.grad = (1 - ab) * (critic(z, ab, scale) - own)
        adam.step()
    return x.detach()


class Exact:
    """The exact critic in the form the guidance lesson's sampler expects."""
    K = 3

    def __call__(self, x, t, c):
        ab = alpha_bar[t][:, None]
        return torch.where((c == self.K)[:, None], guess(x, ab, centres, SD**2), guess(x, ab, centres[:1], SD**2))


def describe(name, x):
    middle = x.reshape(-1, 2).mean(0)
    print(f"{name:<34}{middle[1].item():8.2f}{((x - x.mean(1, keepdim=True)) ** 2).sum(-1).mean().sqrt().item():14.3f}"
          f"{((x.reshape(-1, 2) - middle) ** 2).sum(-1).mean().sqrt().item():14.3f}", flush=True)


real, label = draw(20_000, np.random.default_rng(0))
print(f"{'':<34}{'height':>8}{'spread':>14}{'spread':>14}\n{'':<34}{'of mean':>8}{'in a group':>14}{'of all 256':>14}")
describe("data of the class", torch.tensor(real[label == 0][None]))
saved = {}
start = torch.randn(256, 2, generator=torch.Generator().manual_seed(1))
for scale in (1, 2, 4, 7.5):
    x = guided_sample(Exact(), sched, start, torch.zeros(256, dtype=torch.long), scale, timesteps(1000, 250))
    describe(f"scale {scale}: ordinary sampling", x[None])
    saved[f"0/{scale}"] = x
    for group in (1, 2, 4, 16, 64):
        x = distil(group, scale)
        describe(f"scale {scale}: " + ("SDS, one at a time" if group == 1 else f"groups of {group}"), x)
        saved[f"{group}/{scale}"] = x.reshape(-1, 2)
with open("plane.json", "w") as f:
    json.dump({k: [[round(v, 3) for v in row] for row in x.tolist()] for k, x in saved.items()}, f, separators=(",", ":"))
