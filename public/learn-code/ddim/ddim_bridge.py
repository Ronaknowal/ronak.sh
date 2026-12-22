"""The spiral model sampled by the scratch DDIM loop and by the DDIMScheduler of
Hugging Face diffusers. Three settings have to match: step numbering (the library
counts 0..999), which steps are visited (timestep_spacing), and clip_sample."""
import numpy as np
import torch
from diffusers import DDIMScheduler
from sklearn.datasets import make_swiss_roll
from sklearn.neighbors import NearestNeighbors

import diffusers
from ddim_core import ddim_sample, load_eps_net, timesteps
from ddpm_core import Schedule, linear_betas

print(f"diffusers {diffusers.__version__}, torch {torch.__version__}")
sched = Schedule(linear_betas(1000))
model = load_eps_net("../ddpm/ddpm-2d-model.json", dim=2, hidden=128, depth=3)
held = make_swiss_roll(2000, noise=0.5, random_state=2)[0][:, [0, 2]] / 10


def library(n_steps, x_T, eta=0.0, seed=None, **settings):
    """Sample with DDIMScheduler; the network is told paper step = library timestep + 1."""
    lib = DDIMScheduler(num_train_timesteps=1000, beta_schedule="linear", beta_start=1e-4, beta_end=0.02, **settings)
    lib.set_timesteps(n_steps)
    g = torch.Generator().manual_seed(seed) if seed is not None else None
    x = x_T
    with torch.no_grad():
        for step in lib.timesteps:
            eps_hat = model(x, torch.full((x.shape[0],), int(step) + 1))
            x = lib.step(eps_hat, step, x, eta=eta, generator=g).prev_sample
    return x, [int(s) + 1 for s in lib.timesteps]


x_T = torch.randn(2000, 2, generator=torch.Generator().manual_seed(30))
matched = dict(clip_sample=False, timestep_spacing="trailing")
for eta in (0.0, 1.0):
    mine = ddim_sample(model, sched, x_T, timesteps(1000, 50), eta, generator=torch.Generator().manual_seed(31))
    theirs, visited = library(50, x_T, eta, seed=31, **matched)
    print(f"S = 50, eta = {eta:.0f}: steps {visited[:3]} ... {visited[-2:]}; "
          f"scratch loop against scheduler.step: largest difference {(mine - theirs).abs().max():.1e}")

print("\nwhich paper steps the library visits for S = 10 (timestep + 1):")
for spacing in ("leading", "trailing"):
    print(f"  {spacing:<9} {library(10, x_T[:1], timestep_spacing=spacing, clip_sample=False)[1]}")
print("the first step 'leading' visits, and the signal left there (alpha_bar):")
for S in (2, 5, 10, 50):
    first = library(S, x_T[:1], timestep_spacing="leading", clip_sample=False)[1][0]
    print(f"  S = {S:<3} step {first:4d}, alpha_bar {float(sched.alpha_bar[first]):.2e}")

near = lambda a, b: NearestNeighbors(n_neighbors=1).fit(b).kneighbors(a)[0].mean()
print("\n2,000 samples, eta = 0         sample -> data   data -> sample   outside [-1, 1]")
print(f"held-out data                                                  {(np.abs(held) > 1).any(1).mean():13.3f}")
for S in (2, 5, 10, 50):
    for spacing in ("leading", "trailing"):
        x = library(S, x_T, timestep_spacing=spacing, clip_sample=False)[0].numpy()
        print(f"S = {S:<3} {spacing:<9}             {near(x, held):14.4f}   {near(held, x):14.4f}   {(np.abs(x) > 1).any(1).mean():13.3f}")
x = library(50, x_T, timestep_spacing="trailing")[0].numpy()
print(f"S = 50  trailing, clip_sample left at its default (True): {near(x, held):.4f}   {near(held, x):.4f}   {(np.abs(x) > 1).any(1).mean():.3f}")
