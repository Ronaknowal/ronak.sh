"""Does guidance sample p(x) p(c | x)^s? On the three-class data the tilted
distribution can be computed on a grid, and the sampler can be run with the exact
noise predictions, so the two can be compared directly.

Everything is measured as the height along the top class's direction (the y
coordinate): its mean and standard deviation. Then the deterministic sampler is
followed for s = 1 and s = 4, printing the mean height of its clean-data guess
x0_hat at several steps, to show when the samples are pushed.
"""
import numpy as np
import torch

import mixture_2d as data
from ddim_core import ddim_sample, timesteps
from ddpm_core import Schedule, linear_betas

sched = Schedule(linear_betas(1000))
ab = sched.alpha_bar.numpy()
c = 0


def exact_guided(s):
    def eps(x, t):
        return torch.tensor(data.guided_eps(x.numpy(), ab[int(t[0])], c, s))
    return eps


g = np.linspace(-4.5, 4.5, 361)
grid = np.stack(np.meshgrid(g, g), -1).reshape(-1, 2)
x_T = torch.randn(4000, 2, generator=torch.Generator().manual_seed(4), dtype=torch.float64)
full = timesteps(1000, 1000)
ms = lambda h: f"{h.mean():6.3f} / {h.std():5.3f}"
print("height y of the top class's samples, mean / standard deviation")
print(f"{'s':>4}{'tilted p(x) p(top | x)^s':>27}{'DDIM, 1,000 steps':>20}{'DDPM, 1,000 steps':>20}")
for s in (1, 1.5, 2, 3, 4):
    w = data.tilted_density(grid, c, s)
    mean = (w * grid[:, 1]).sum()
    sd = np.sqrt((w * (grid[:, 1] - mean) ** 2).sum())
    ddim = ddim_sample(exact_guided(s), sched, x_T, full).numpy()[:, 1]
    ddpm = ddim_sample(exact_guided(s), sched, x_T, full, eta=1.0, generator=torch.Generator().manual_seed(5)).numpy()[:, 1]
    print(f"{s:>4}{mean:>15.3f} / {sd:5.3f}{ms(ddim):>20}{ms(ddpm):>20}")

print("\nDDIM with 1,000 steps: mean height of the guess x0_hat on the way down")
print(f"{'step':>6}{'signal share':>14}{'s = 1':>9}{'s = 4':>9}")
paths = {}
for s in (1, 4):
    _, path = ddim_sample(exact_guided(s), sched, x_T[:1000], full, keep=True)
    paths[s] = path
for t in (1000, 800, 600, 500, 400, 300, 200, 100, 1):
    i = 1000 - t  # path[i] is the state at step t
    row = []
    for s in (1, 4):
        x = paths[s][i].numpy()
        e = data.guided_eps(x, ab[t], c, s)
        row.append(((x - np.sqrt(1 - ab[t]) * e) / np.sqrt(ab[t]))[:, 1].mean())
    print(f"{t:>6}{ab[t]:>14.4f}{row[0]:>9.3f}{row[1]:>9.3f}")
