"""Score distillation on real data: 8 x 8 handwritten digits, no 3D at all.

The critic is the guidance lesson's digit network, trained here in the same way. The
"scene" is the picture itself, so whatever goes wrong is not the renderer's fault.
Each method makes 20 pictures of every digit:
  sampling   the guidance lesson's DDIM sampler, 50 steps
  SDS        20 separate runs per digit
  VSD        the 20 pictures of a digit share a second network, a copy of the critic
             that keeps learning to predict the noise in the current pictures
Writes digits.json. Training takes a few minutes, the rest a few more."""
import copy
import json
import math

import numpy as np
import torch
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

from cfg_core import CondEpsNet, guided, guided_sample, train_cfg
from ddim_core import timesteps
from ddpm_core import Schedule, linear_betas

digits = load_digits()
pixels, labels = digits.data / 8.0 - 1.0, digits.target
order = np.random.default_rng(0).permutation(len(pixels))
train, test = order[:1500], order[1500:]
judge = LogisticRegression(max_iter=5000).fit(pixels[train], labels[train])
average = np.stack([pixels[train][labels[train] == k].mean(0) for k in range(10)])

torch.manual_seed(0)
sched = Schedule(linear_betas(1000))
critic = CondEpsNet(dim=64, T=1000, n_classes=10, hidden=256, depth=3)
train_cfg(critic, sched, torch.tensor(pixels[train], dtype=torch.float32), torch.tensor(labels[train]),
          steps=40000, p_uncond=0.2, seed=1, report=(10000, 40000))
critic.eval().requires_grad_(False)
asked = torch.arange(10).repeat_interleave(20)


def distil(scale, shared, steps=2000, seed=0):
    torch.manual_seed(seed)
    x = (0.5 * torch.randn(200, 64)).requires_grad_()
    adam = torch.optim.Adam([x], lr=0.02)
    own = copy.deepcopy(critic).requires_grad_(True)
    learn = torch.optim.Adam(own.parameters(), lr=1e-3)
    for step in range(steps):
        for g in adam.param_groups:
            g["lr"] = 0.02 * (0.5 * (1 + math.cos(math.pi * step / steps)) + 0.02)
        t, eps = torch.randint(20, 981, (200,)), torch.randn(200, 64)
        with torch.no_grad():
            z = sched.q_sample(x, t, eps)
            wanted = guided(critic, asked, scale)(z, t)
            present = own(z, t, asked) if shared else eps            # the only difference
        x.grad = (1 - sched.alpha_bar[t]).float()[:, None] * (wanted - present)
        adam.step()
        if shared:                                                   # keep `own` up to date
            clean, who = x.detach().repeat(3, 1), asked.repeat(3)
            t, eps = torch.randint(1, 1001, (600,)), torch.randn(600, 64)
            loss = ((own(sched.q_sample(clean, t, eps), t, who) - eps) ** 2).mean()
            learn.zero_grad()
            loss.backward()
            learn.step()
    return x.detach().numpy()


def report(name, x, who):
    seen = np.clip(x, -1, 1)
    apart = [np.sqrt(((seen[who == k][:, None] - seen[who == k][None]) ** 2).mean(-1)) for k in range(10)]
    apart = np.mean([d[np.triu_indices(len(d), 1)].mean() for d in apart])
    to_average = np.sqrt(((seen - average[who]) ** 2).mean(-1)).mean()
    print(f"{name:<24}{np.mean(judge.predict(seen) == who):8.3f}{apart:10.3f}{to_average:12.3f}"
          f"{seen.std(1).mean():11.3f}{np.mean(np.abs(x) > 1.1):10.3f}", flush=True)


print(f"\n{'':<24}{'label':>8}{'distance':>10}{'distance to':>12}{'contrast':>11}{'pixels':>10}")
print(f"{'':<24}{'agrees':>8}{'apart':>10}{'average':>12}{'':>11}{'> 1.1':>10}")
report("held-out digits", pixels[test], labels[test])
first = [np.flatnonzero(labels[test] == k)[:4] for k in range(10)]
saved = {"real": pixels[test][np.concatenate(first)]}
noise = torch.randn(200, 64, generator=torch.Generator().manual_seed(2))
rows = [20 * k + i for k in range(10) for i in range(4)]
for scale in (1, 3, 7.5):
    for name in ("sampling", "SDS", "VSD"):
        x = guided_sample(critic, sched, noise, asked, scale, timesteps(1000, 50)).numpy() if name == "sampling" \
            else distil(scale, name == "VSD")
        report(f"{name}, scale {scale}", x, asked.numpy())
        saved[f"{name}/{scale}"] = x[rows]
as_bytes = lambda p: np.round((np.clip(p, -1, 1) + 1) * 127.5).astype(int).tolist()
with open("digits.json", "w") as f:
    json.dump({k: [as_bytes(p) for p in x] for k, x in saved.items()}, f, separators=(",", ":"))
