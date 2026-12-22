"""The same trained spiral model, sampled by the scratch loop and by the
DDPMScheduler of Hugging Face diffusers. Run ddpm_2d.py first.

Two conventions differ: diffusers numbers steps 0..999 where the paper and
ddpm_core use 1..1000, and its scheduler clips the predicted x_0 to [-1, 1]
unless told not to."""
import json

import numpy as np
import torch
from diffusers import DDPMScheduler
from sklearn.datasets import make_swiss_roll
from sklearn.neighbors import NearestNeighbors

import diffusers
from ddpm_core import EpsNet, Schedule, linear_betas, sample

print(f"diffusers {diffusers.__version__}, torch {torch.__version__}")
sched = Schedule(linear_betas(1000))
saved = json.load(open("ddpm-2d-model.json"))
model = EpsNet(dim=2, T=1000, hidden=128, depth=3)
linears = [m for m in model.net if isinstance(m, torch.nn.Linear)]
for layer, w in zip(linears, saved["layers"]):
    layer.weight.data = torch.tensor(w["w"], dtype=torch.float32)
    layer.bias.data = torch.tensor(w["b"], dtype=torch.float32)
model.eval()

lib = DDPMScheduler(num_train_timesteps=1000, beta_schedule="linear", beta_start=1e-4, beta_end=0.02,
                    variance_type="fixed_small", clip_sample=False)
print(f"library betas equal ours: largest difference {(lib.betas.double() - sched.beta[1:]).abs().max():.1e}")

# Forward: the same x_0, noise and step give the same x_t (paper step t is library timestep t - 1).
x0 = torch.tensor(make_swiss_roll(5, noise=0.5, random_state=4)[0][:, [0, 2]] / 10, dtype=torch.float32)
eps = torch.randn(5, 2, generator=torch.Generator().manual_seed(5))
t = torch.tensor([1, 10, 100, 500, 1000])
ours = sched.q_sample(x0, t, eps)
theirs = lib.add_noise(x0, eps, t - 1)
print(f"add_noise against q_sample: largest difference {(ours - theirs).abs().max():.1e}")


def library_sample(scheduler, n, seed):
    g = torch.Generator().manual_seed(seed)
    scheduler.set_timesteps(1000)
    x = torch.randn(n, 2, generator=g)
    with torch.no_grad():
        for step in scheduler.timesteps:
            eps_hat = model(x, torch.full((n,), int(step) + 1))
            x = scheduler.step(eps_hat, step, x, generator=g).prev_sample
    return x


# Reverse: same noise draws in the same order, so the two chains should agree to rounding.
mine, _ = sample(model, sched, 2000, 2, variance="beta_tilde", generator=torch.Generator().manual_seed(11))
theirs = library_sample(lib, 2000, seed=11)
print(f"2,000 samples, scratch loop against scheduler.step: largest difference {(mine - theirs).abs().max():.1e}")

# The default clip_sample=True assumes data in [-1, 1]; the spiral reaches 1.52.
clipped = library_sample(DDPMScheduler(num_train_timesteps=1000, beta_schedule="linear", variance_type="fixed_small"),
                         2000, seed=11).numpy()
held = make_swiss_roll(2000, noise=0.5, random_state=2)[0][:, [0, 2]] / 10
outside = lambda a: (np.abs(a) > 1).any(axis=1).mean()
near = lambda a, b: NearestNeighbors(n_neighbors=1).fit(b).kneighbors(a)[0].mean()
print("\n                      outside [-1, 1]   sample -> data   data -> sample")
print(f"held-out data         {outside(held):15.3f}")
print(f"clip_sample=False     {outside(theirs.numpy()):15.3f}   {near(theirs.numpy(), held):14.4f}   {near(held, theirs.numpy()):14.4f}")
print(f"clip_sample=True      {outside(clipped):15.3f}   {near(clipped, held):14.4f}   {near(held, clipped):14.4f}")
