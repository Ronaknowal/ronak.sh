"""Consistency distillation on the spiral, with the DDPM lesson's saved network as the
teacher (../ddpm/ddpm-2d-model.json; no retraining) and the DDIM step as its ODE solver.

The teacher only knows its own 1,000 noise levels, so the grid is every 20th of them,
steps 1, 20, 40, ..., 1000 (51 levels), the "skipping step" of 20 that latent
consistency models use. In the DDIM lesson's coordinates xbar = x_t / sqrt(alpha_bar_t)
and sigma = sqrt((1 - alpha_bar_t) / alpha_bar_t), so xbar = x_0 + sigma * eps and the
DDIM step is an Euler step in sigma. A consistency-training student, which sees only the
3,000 training points, is trained for comparison. Writes cd-2d-samples.json.
"""
import json
import math

import numpy as np
import torch
from sklearn.datasets import make_swiss_roll
from sklearn.neighbors import NearestNeighbors

from cm_core import ConsistencyNet, multistep, train
from ddim_core import ddim_sample, load_eps_net, timesteps
from ddpm_core import Schedule, linear_betas

torch.manual_seed(0)
torch.set_num_threads(1)  # the tensors are small; one thread is fastest and keeps runs repeatable
sched = Schedule(linear_betas(1000))
teacher_net = load_eps_net("../ddpm/ddpm-2d-model.json", dim=2, hidden=128, depth=3)
ab = sched.alpha_bar.float()
sigma_of_step = ((1 - ab) / ab).sqrt()  # entry t is sigma at DDPM step t

grid_steps = torch.tensor([1] + list(range(20, 1001, 20)))
sigmas = sigma_of_step[grid_steps]
SIGMA_MIN, SIGMA_MAX = float(sigmas[0]), float(sigmas[-1])


def ddim_teacher(xbar, s, s_next):
    """One DDIM step (eta = 0) from noise level s to s_next, in xbar coordinates."""
    t = grid_steps[torch.searchsorted(sigmas, s.contiguous())]
    with torch.no_grad():
        eps_hat = teacher_net(xbar / torch.sqrt(1 + s**2).view(-1, 1), t)
    return xbar + (s_next - s).view(-1, 1) * eps_hat


def spiral(n, seed):
    points, _ = make_swiss_roll(n, noise=0.5, random_state=seed)
    return points[:, [0, 2]] / 10.0


train_x, held, valid = spiral(3000, 1), spiral(2000, 2), spiral(2000, 3)  # train and held-out as in ddpm_2d.py
train_t = torch.tensor(train_x, dtype=torch.float32)


def data(n, g):
    return train_t[torch.randint(0, len(train_t), (n,), generator=g)]


def nearest(a, b):
    return NearestNeighbors(n_neighbors=1).fit(b).kneighbors(a)[0].mean()


def start(n, seed):
    """The DDPM start x_1000 ~ N(0, I), in xbar coordinates."""
    return torch.randn(n, 2, generator=torch.Generator().manual_seed(seed)) * math.sqrt(1 + SIGMA_MAX**2)


print(f"grid: DDPM steps 1, 20, ..., 1000; sigma from {SIGMA_MIN:.4f} to {SIGMA_MAX:.1f}")
students = {}
for name, teacher in (("CD", ddim_teacher), ("CT", None)):
    print(f"{name}: 20,000 steps of 512, target network EMA 0.95")
    students[name] = train(ConsistencyNet(2, SIGMA_MIN, hidden=128, depth=3, n_freq=6), data, sigmas, 20000,
                           teacher=teacher, batch=512, mu=0.95, seed=1, report=(10000, 20000))

candidates = [float(sigma_of_step[t]) for t in range(20, 1000, 20)]


def choose_taus(model, k):
    """Greedy re-noising levels for k steps, judged on a separate validation spiral and starts."""
    taus, x0 = [], start(2000, 30)
    for _ in range(k - 1):
        options = sorted((c for c in candidates if not taus or c < taus[-1]), reverse=True)
        options = options[:len(options) - (k - 2 - len(taus))]  # leave room for the later steps
        taus.append(min(options, key=lambda c: nearest(
            multistep(model, x0, SIGMA_MAX, taus + [c], torch.Generator().manual_seed(31)).numpy(), valid)))
    return taus


x_T = start(2000, 20)  # the starting noise of ddim_2d.py
print("\n2,000 samples from the same starting noise    sample -> data   data -> sample   sample -> training   network calls")
saved = {"data": np.round(held[:600], 4).tolist()}


def show(label, key, x, calls):
    print(f"{label:<44}  {nearest(x, held):14.4f}   {nearest(held, x):14.4f}   {nearest(x, train_x):17.4f}   {calls:13d}")
    if key:
        saved[key] = np.round(x[:600], 4).tolist()


for S in (1000, 50, 4, 2, 1):
    x = ddim_sample(teacher_net, sched, x_T / math.sqrt(1 + SIGMA_MAX**2), timesteps(1000, S), 0.0).numpy()
    show(f"teacher, DDIM with S = {S}", f"ddim-{S}" if S <= 4 else None, x, S)
for name, model in students.items():
    for k in (1, 2, 4):
        taus = choose_taus(model, k)
        x = multistep(model, x_T, SIGMA_MAX, taus, torch.Generator().manual_seed(21)).numpy()
        show(f"{name} student, {k} step{'s' if k > 1 else ''}", f"{name.lower()}-{k}", x, k)
        if taus:
            print(f"{'':<46}re-noised to sigma = {', '.join(f'{t:.2f}' for t in taus)}")

with open("cd-2d-samples.json", "w") as f:
    json.dump(saved, f, separators=(",", ":"))
print("saved cd-2d-samples.json")
