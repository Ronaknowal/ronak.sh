"""The DDPM lesson's spiral model (../ddpm/ddpm-2d-model.json), sampled with fewer
steps. No retraining: only the sampler changes. Writes ddim-2d-runs.json for the
drawings."""
import json

import numpy as np
import torch
from sklearn.datasets import make_swiss_roll
from sklearn.neighbors import NearestNeighbors

from ddim_core import ddim_sample, load_eps_net, timesteps
from ddpm_core import Schedule, linear_betas

sched = Schedule(linear_betas(1000))
model = load_eps_net("../ddpm/ddpm-2d-model.json", dim=2, hidden=128, depth=3)


def spiral(n, seed):
    points, _ = make_swiss_roll(n, noise=0.5, random_state=seed)
    return points[:, [0, 2]] / 10.0


train_x, held = spiral(3000, 1), spiral(2000, 2)  # the same sets as ddpm_2d.py


def nearest(a, b):
    """Mean distance from each point of a to the closest point of b."""
    return NearestNeighbors(n_neighbors=1).fit(b).kneighbors(a)[0].mean()


x_T = torch.randn(2000, 2, generator=torch.Generator().manual_seed(20))
print("2,000 samples from the same starting noise    sample -> data   data -> sample   sample -> training   network calls")
runs, saved = {}, {}
for S in (1000, 100, 50, 20, 10, 5):
    for eta in (1.0, 0.0):
        x, path = ddim_sample(model, sched, x_T, timesteps(1000, S), eta,
                              generator=torch.Generator().manual_seed(21), keep=True)
        x = x.numpy()
        runs[(S, eta)] = x
        name = f"S = {S:<4}  eta = {eta:.0f}" + ("  (DDPM)" if S == 1000 and eta == 1 else "")
        print(f"{name:<44}  {nearest(x, held):14.4f}   {nearest(held, x):14.4f}   {nearest(x, train_x):17.4f}   {S:13d}")
        if S <= 50:
            saved[f"{S}-{eta:.0f}"] = {"final": np.round(x[:600], 4).tolist(),
                                       "paths": [np.round(p[:40].numpy(), 4).tolist() for p in path]}

print("\nsame starting noise, how far each sample lands from its eta = 0, S = 1000 version (mean distance)")
for S in (100, 50, 20, 10, 5):
    print(f"  eta = 0, S = {S:<4} {np.linalg.norm(runs[(S, 0.0)] - runs[(1000, 0.0)], axis=1).mean():.4f}")
ddpm_again = ddim_sample(model, sched, x_T, timesteps(1000, 1000), 1.0, generator=torch.Generator().manual_seed(22)).numpy()
print(f"  DDPM run twice with different fresh noise: {np.linalg.norm(ddpm_again - runs[(1000, 1.0)], axis=1).mean():.4f} apart")

with open("ddim-2d-runs.json", "w") as f:
    json.dump({"data": np.round(held[:600], 4).tolist(), "runs": saved}, f, separators=(",", ":"))
print("saved ddim-2d-runs.json")
