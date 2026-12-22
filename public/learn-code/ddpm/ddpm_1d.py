"""Train a noise predictor on the one-dimensional two-bump data, compare it with
the best possible prediction (computable here because the data are a known
mixture), and sample from both. Writes ddpm-1d-model.json."""
import json

import numpy as np
import torch

import mixture_1d as data
from ddpm_core import EpsNet, Schedule, linear_betas, reverse_mean, sample, to_json_layers, train

torch.manual_seed(0)
sched = Schedule(linear_betas(1000))
rng = np.random.default_rng(1)
train_x = torch.tensor(data.draw(4000, rng), dtype=torch.float32).view(-1, 1)
held_x = data.draw(4000, rng)
print(f"training points {len(train_x)}, held-out points {len(held_x)}")

model = EpsNet(dim=1, T=sched.T, hidden=64, depth=3)
train(model, sched, train_x, steps=8000, batch=256, lr=2e-3, seed=2, report=(2000, 4000, 6000, 8000))
model.eval()

# The loss on held-out points at a few steps, beside the loss of the best possible prediction.
print("\n   t   held-out L_simple   best possible   gap between the two predictions (RMS)")
for t in (10, 100, 300, 600, 900):
    ab = float(sched.alpha_bar[t])
    eps = rng.standard_normal(held_x.size)
    x_t = np.sqrt(ab) * held_x + np.sqrt(1 - ab) * eps
    with torch.no_grad():
        net = model(torch.tensor(x_t, dtype=torch.float32).view(-1, 1), torch.full((x_t.size,), t)).numpy().ravel()
    best = data.best_eps(x_t, ab)
    print(f"{t:4d}   {np.mean((eps - net) ** 2):17.4f}   {np.mean((eps - best) ** 2):13.4f}   "
          f"{np.sqrt(np.mean((net - best) ** 2)):10.4f}")


def wasserstein(samples):
    """Mean distance between sorted samples and the data's quantiles (1-D Wasserstein-1)."""
    grid = np.linspace(-4, 4, 40001)
    cdf = np.cumsum(data.density(grid)) * (grid[1] - grid[0])
    q = (np.arange(samples.size) + 0.5) / samples.size
    return np.mean(np.abs(np.sort(samples) - np.interp(q, cdf / cdf[-1], grid)))


def exact_sampler(n, seed):
    """The same ancestral sampler, with the best possible noise prediction in place of a network."""
    r = np.random.default_rng(seed)
    x = r.standard_normal(n)
    for t in range(sched.T, 0, -1):
        x = reverse_mean(sched, x, t, data.best_eps(x, float(sched.alpha_bar[t])))
        if t > 1:
            x = x + np.sqrt(float(sched.beta[t])) * r.standard_normal(n)
    return x


net_samples, _ = sample(model, sched, 20000, 1, variance="beta", generator=torch.Generator().manual_seed(3))
net_samples = net_samples.numpy().ravel()
best_samples = exact_sampler(20000, 4)
print("\n20,000 samples each       share below zero   distance to the data (W1)")
print(f"data (exact)              {data.WEIGHTS[0]:16.4f}   {0:10.4f}")
print(f"held-out data points      {(held_x < 0).mean():16.4f}   {wasserstein(held_x):10.4f}")
print(f"trained network           {(net_samples < 0).mean():16.4f}   {wasserstein(net_samples):10.4f}")
print(f"best possible prediction  {(best_samples < 0).mean():16.4f}   {wasserstein(best_samples):10.4f}")

with open("ddpm-1d-model.json", "w") as f:
    json.dump({"T": sched.T, "schedule": "linear", "n_freq": model.n_freq, "layers": to_json_layers(model)}, f,
              separators=(",", ":"))
print("saved ddpm-1d-model.json")
