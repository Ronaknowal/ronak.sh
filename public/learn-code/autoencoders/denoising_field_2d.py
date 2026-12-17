"""A denoising autoencoder on points in the plane, where its arrows can be drawn.

The clean data lie close to three quarters of a circle of radius 1. Each model is trained to
map a noisy copy x + noise (Gaussian, standard deviation sigma) back to the clean point.
After training, the arrow r(x) - x at any point x shows where the model moves it.
Writes field-models.json for the lesson's arrow drawing.
"""
import json

import numpy as np
import torch
from torch import nn

from ae_common import rounded

rng = np.random.default_rng(21)
angles = rng.uniform(0.0, 1.5 * np.pi, size=400)
radii = 1.0 + rng.normal(0.0, 0.02, size=400)
clean = np.stack([radii * np.cos(angles), radii * np.sin(angles)], axis=1)
data = torch.from_numpy(clean).float()


def distance_to_arc(points):
    """Distance from each point to the three-quarter circle (arc ends included)."""
    theta = np.mod(np.arctan2(points[:, 1], points[:, 0]), 2 * np.pi)
    radial = np.abs(np.linalg.norm(points, axis=1) - 1.0)
    ends = np.array([[1.0, 0.0], [0.0, -1.0]])
    to_ends = np.min(np.linalg.norm(points[:, None, :] - ends[None], axis=2), axis=1)
    return np.where(theta <= 1.5 * np.pi, radial, to_ends)


def fit(sigma, steps=6000, seed=0):
    torch.manual_seed(seed)
    model = nn.Sequential(nn.Linear(2, 32), nn.Tanh(), nn.Linear(32, 32), nn.Tanh(), nn.Linear(32, 2))
    optimizer = torch.optim.Adam(model.parameters(), lr=0.003)
    generator = torch.Generator().manual_seed(seed + 1)
    for _ in range(steps):
        x = data[torch.randperm(len(data), generator=generator)[:128]]
        noisy = x + sigma * torch.randn(x.shape, generator=generator)
        loss = ((model(noisy) - x) ** 2).sum(axis=1).mean()
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    return model


test_rng = np.random.default_rng(22)
saved = {"clean": rounded(clean[::4], 3), "models": {}}
for sigma in (0.1, 0.2, 0.4):
    model = fit(sigma)
    noisy = clean + sigma * test_rng.normal(size=clean.shape)
    with torch.no_grad():
        once = model(torch.from_numpy(noisy).float()).numpy().astype(np.float64)
        twice = model(torch.from_numpy(once).float()).numpy().astype(np.float64)
    print(f"sigma {sigma}: mean distance to the arc  noisy {distance_to_arc(noisy).mean():.3f}"
          f"  after one pass {distance_to_arc(once).mean():.3f}  after two {distance_to_arc(twice).mean():.3f}")
    with torch.no_grad():
        centre = model(torch.zeros(1, 2)).numpy()[0]
    print(f"           the point (0, 0) is sent to ({centre[0]:.2f}, {centre[1]:.2f})")
    layers = [m for m in model if isinstance(m, nn.Linear)]
    saved["models"][str(sigma)] = [{"W": rounded(l.weight.detach().numpy().T, 5), "b": rounded(l.bias.detach().numpy(), 5)}
                                   for l in layers]
with open("field-models.json", "w") as f:
    json.dump(saved, f, separators=(",", ":"))
print("saved field-models.json")
