"""Classifier-free guidance on the three-class data, twice: with the exact noise
predictions of mixture_2d.py, so that only guidance itself is being tested, and with
a network trained on 3,000 labelled points with the label dropped 20% of the time.

For each guidance scale s, 2,000 samples of the top class are drawn with the
deterministic DDIM sampler (50 steps) from the same starting noise, and judged by
the exact classifier of the clean data: how many it puts in the top class, how
sure it is on average, how widely the samples spread and where their centre is.
Writes cfg-2d-model.json (the trained network) for cfg_bridge.py.
"""
import json

import numpy as np
import torch

import mixture_2d as data
from cfg_core import CondEpsNet, guided, train_cfg
from ddim_core import ddim_sample, timesteps
from ddpm_core import Schedule, linear_betas, to_json_layers

sched = Schedule(linear_betas(1000))
ab = sched.alpha_bar.numpy()
steps = timesteps(1000, 50)
scales = (0, 1, 1.5, 2, 3, 4, 6)
c = 0  # the top class


def exact_guided(s):
    """The guided prediction from the exact formulas, in the form ddim_sample expects."""
    def eps(x, t):
        return torch.tensor(data.guided_eps(x.numpy(), ab[int(t[0])], c, s))
    return eps


def judge(x):
    post = data.posterior(x, 1.0)
    spread = np.sqrt(((x - x.mean(0)) ** 2).sum(1).mean())
    return (post.argmax(1) == c).mean(), post[:, c].mean(), spread, x.mean(0)


x_T = torch.randn(2000, 2, generator=torch.Generator().manual_seed(1), dtype=torch.float64)
real, labels = data.draw(200000, np.random.default_rng(0))
top = real[labels == c]
acc, conf, spread, centre = judge(top)
head = f"{'':<22}{'in top class':>13}{'mean p(top | x)':>17}{'spread':>9}{'centre':>18}"
row = lambda name, r: print(f"{name:<22}{r[0]:13.3f}{r[1]:17.3f}{r[2]:9.3f}   ({r[3][0]:6.3f}, {r[3][1]:6.3f})")
print("2,000 samples of the top class, DDIM with 50 steps, exact noise predictions")
print(head)
row("data of the top class", (acc, conf, spread, centre))
exact_runs = {}
for s in scales:
    x = ddim_sample(exact_guided(s), sched, x_T, steps).numpy()
    exact_runs[s] = x
    row(f"s = {s}", judge(x))

# Same scales, a trained network. The label is dropped 20% of the time in training.
torch.manual_seed(0)
x0, lab = data.draw(3000, np.random.default_rng(1))
model = CondEpsNet(dim=2, T=1000, n_classes=3, hidden=128, depth=3)
print()
train_cfg(model, sched, torch.tensor(x0, dtype=torch.float32), torch.tensor(lab), steps=20000, p_uncond=0.2,
          seed=2, report=(10000, 20000))
model.eval()
print("\nthe same, with the trained network (unconditional and conditional from one network)")
print(head)
start = x_T.float()
cls = torch.full((2000,), c, dtype=torch.long)
for s in scales:
    x = ddim_sample(guided(model, cls, s), sched, start, steps).numpy()
    r = judge(x)
    row(f"s = {s}", r)

with open("cfg-2d-model.json", "w") as f:
    json.dump({"T": 1000, "n_freq": 8, "n_classes": 3, "layers": to_json_layers(model)}, f, separators=(",", ":"))
print("saved cfg-2d-model.json")
