"""Wasserstein critics trained to optimality: weight clipping against a gradient penalty.

Part 1  A ring of eight spots (radius 2, spread 0.02) against a fixed generator that adds
        unit normal noise to the ring, the set-up of Gulrajani et al. (2017), section 3.1.
        Four critics with the same network and seed: clipping at 0.001, 0.01 and 0.1
        (RMSProp), and a gradient penalty with lambda = 10 (Adam).
Part 2  One dimension: the museum visits against a generator stuck at 1.3 hours. The
        trained critic is compared with the exact best critic f* of earth_mover.py.
Writes critics.json, which the lesson's lab draws.
"""
import json

import numpy as np
import torch
import torch.nn as nn

from variants_common import write_json

torch.set_num_threads(1)
ANGLES = np.arange(8) * np.pi / 4
SPOTS = 2.0 * np.stack([np.cos(ANGLES), np.sin(ANGLES)], axis=1)


def ring(rng, n):
    return (SPOTS[rng.integers(0, 8, n)] + 0.02 * rng.standard_normal((n, 2))).astype(np.float32)


def noisy_ring(rng, n):
    return ring(rng, n) + rng.standard_normal((n, 2)).astype(np.float32)


def critic(inputs):
    return nn.Sequential(nn.Linear(inputs, 64), nn.ReLU(), nn.Linear(64, 64), nn.ReLU(),
                         nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 1))


def input_gradient(f, x, create_graph=False):
    x = x.clone().requires_grad_(True)
    g, = torch.autograd.grad(f(x).sum(), x, create_graph=create_graph)
    return g


def train_critic(real_fn, fake_fn, inputs, method, c=None, steps=3000, seed=0):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    f = critic(inputs)
    if method == "clip":
        opt = torch.optim.RMSprop(f.parameters(), lr=1e-3)
    else:
        opt = torch.optim.Adam(f.parameters(), lr=1e-3, betas=(0.0, 0.9))
    for _ in range(steps):
        real, fake = torch.tensor(real_fn(rng, 256)), torch.tensor(fake_fn(rng, 256))
        loss = f(fake).mean() - f(real).mean()            # the critic maximises E f(real) - E f(fake)
        if method == "gp":
            eps = torch.tensor(rng.random((256, 1)).astype(np.float32))
            between = eps * real + (1 - eps) * fake          # points on lines between pairs
            norm = input_gradient(f, between, create_graph=True).norm(dim=1)
            loss = loss + 10.0 * ((norm - 1) ** 2).mean()   # lambda = 10
        opt.zero_grad()
        loss.backward()
        opt.step()
        if method == "clip":
            with torch.no_grad():
                for p in f.parameters():
                    p.clamp_(-c, c)
    return f


def weights_of(f):
    return np.concatenate([p.detach().numpy().ravel() for p in f.parameters() if p.dim() > 1])


print("Part 1. Ring of eight spots against the ring plus unit noise")
check = np.random.default_rng(123)
real_test, fake_test = torch.tensor(ring(check, 4000)), torch.tensor(noisy_ring(check, 4000))
axis = np.linspace(-3, 3, 41).astype(np.float32)
grid = torch.tensor(np.stack(np.meshgrid(axis, axis), -1).reshape(-1, 2))   # rows: y, columns: x
spot_distance = np.min(np.linalg.norm(grid.numpy()[:, None] - SPOTS[None], axis=2), axis=1)
saved = {"axis": axis.round(3).tolist(), "critics": [],
         "real": ring(np.random.default_rng(5), 80).round(3).tolist(),
         "fake": noisy_ring(np.random.default_rng(6), 80).round(3).tolist()}
print("  critic             estimate of W   |grad f| at samples: 5%    median   95%   weights at +-c   corr(f, -distance to spot)")
for method, c in [("clip", 0.001), ("clip", 0.01), ("clip", 0.1), ("gp", None)]:
    f = train_critic(ring, noisy_ring, 2, method, c)
    with torch.no_grad():
        estimate = (f(real_test).mean() - f(fake_test).mean()).item()
        values = f(grid).numpy()[:, 0]
    norms = input_gradient(f, torch.cat([real_test, fake_test])).norm(dim=1).numpy()
    w = weights_of(f)
    at_limit = float(np.mean(np.abs(np.abs(w) - c) < 0.01 * c)) if c else None
    corr = float(np.corrcoef(values, -spot_distance)[0, 1])
    name = f"clip c = {c}" if c else "gradient penalty"
    lo, med, hi = np.percentile(norms, [5, 50, 95])
    limit_text = f"{at_limit:.2f}" if c else "none"
    print(f"  {name:17s}  {estimate:13.4g}   {lo:20.3g} {med:9.3g} {hi:7.3g}   {limit_text:>14s}   {corr:10.3f}")
    span = c if c else float(np.abs(w).max())
    counts, _ = np.histogram(w, bins=20, range=(-span, span))
    saved["critics"].append({"name": name, "c": c, "estimate": estimate, "grad": [float(lo), float(med), float(hi)],
                             "atLimit": at_limit, "corr": corr, "span": span, "hist": counts.tolist(),
                             "values": [float(f"{v:.4g}") for v in values - values.mean()]})   # centred: a constant does not matter

print("\nPart 2. One dimension: museum visits against a generator at 1.3 h (exact W1 = 0.5338)")
visits = np.array(json.loads(open("visits.json").read())["train"], dtype=np.float32)[:, None]


def visit_batch(rng, n):
    return visits[rng.integers(0, len(visits), n)]


def stuck(rng, n):
    return rng.normal(1.3, 0.1, (n, 1)).astype(np.float32)


line = torch.linspace(0, 3, 61)[:, None]
saved["oneD"] = {"x": line[:, 0].numpy().round(3).tolist()}
probe = torch.tensor([[0.75], [1.3], [2.0]])
fake_1d = torch.tensor(stuck(np.random.default_rng(9), 20000))
f = train_critic(visit_batch, stuck, 1, "gp")
with torch.no_grad():
    estimate = (f(torch.tensor(visits)).mean() - f(fake_1d).mean()).item()
    at = f(probe).numpy()[:, 0]
    saved["oneD"]["critic"] = [round(float(v), 4) for v in f(line).numpy()[:, 0]]
print(f"  gradient-penalty critic: estimate of W1 {estimate:.4f}")
print(f"  f(0.75) = {at[0]:+.3f}, f(1.3) = {at[1]:+.3f}, f(2.0) = {at[2]:+.3f}   (lowest at the generator)")

write_json("critics.json", saved)
print("\nWrote critics.json")
