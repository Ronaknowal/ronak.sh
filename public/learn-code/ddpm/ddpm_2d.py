"""DDPM on a two-dimensional spiral: train the noise predictor with L_simple,
then sample with three choices of reverse-step noise. Writes ddpm-2d-model.json
(weights) and ddpm-2d-chain.json (samples part way through the reverse chain)."""
import json

import numpy as np
import torch
from sklearn.datasets import make_swiss_roll
from sklearn.neighbors import NearestNeighbors

from ddpm_core import EpsNet, Schedule, linear_betas, sample, to_json_layers, train


def spiral(n, seed):
    points, _ = make_swiss_roll(n, noise=0.5, random_state=seed)
    return points[:, [0, 2]] / 10.0


torch.manual_seed(0)
sched = Schedule(linear_betas(1000))
train_x = torch.tensor(spiral(3000, 1), dtype=torch.float32)
held = spiral(2000, 2)
print(f"training points {len(train_x)}, held-out points {len(held)}; "
      f"x from {train_x[:, 0].min():.2f} to {train_x[:, 0].max():.2f}, y from {train_x[:, 1].min():.2f} to {train_x[:, 1].max():.2f}")

model = EpsNet(dim=2, T=sched.T, hidden=128, depth=3)
train(model, sched, train_x, steps=30000, batch=512, lr=2e-3, seed=2, report=(10000, 20000, 30000))
model.eval()


def nearest(a, b):
    """Mean distance from each point of a to the closest point of b."""
    return NearestNeighbors(n_neighbors=1).fit(b).kneighbors(a)[0].mean()


reference = spiral(2000, 3)
train_np = train_x.numpy()
print("\n2,000 points each               sample -> data   data -> sample   sample -> training")
print(f"a second held-out set           {nearest(reference, held):14.4f}   {nearest(held, reference):14.4f}   {nearest(reference, train_np):17.4f}")
keep = (1000, 600, 300, 150, 50, 0)
chains = {}
for variance, seed in (("beta", 10), ("beta_tilde", 11), ("none", 12)):
    x, saved = sample(model, sched, 2000, 2, variance=variance, generator=torch.Generator().manual_seed(seed), keep=keep)
    x = x.numpy()
    label = {"beta": "sigma^2 = beta_t", "beta_tilde": "sigma^2 = beta_tilde_t", "none": "no fresh noise"}[variance]
    print(f"{label:<30}  {nearest(x, held):14.4f}   {nearest(held, x):14.4f}   {nearest(x, train_np):17.4f}")
    chains[variance] = {str(t): np.round(saved[t][:600].numpy(), 4).tolist() for t in keep}

with open("ddpm-2d-model.json", "w") as f:
    json.dump({"T": sched.T, "schedule": "linear", "n_freq": model.n_freq, "layers": to_json_layers(model)}, f,
              separators=(",", ":"))
with open("ddpm-2d-chain.json", "w") as f:
    json.dump({"steps": list(keep), "data": np.round(held[:600], 4).tolist(), "chains": chains}, f, separators=(",", ":"))
print("saved ddpm-2d-model.json and ddpm-2d-chain.json")
