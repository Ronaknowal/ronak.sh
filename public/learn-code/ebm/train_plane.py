"""One energy network, one data set, eight training rules, five seeds: how good is the density each rule learns?"""
import json
import math

import numpy as np
import torch
from torch import nn

from ebm_common import Energy, crescents, each_crescent, grid, langevin, noise, score_on_grid, upper_share, HALF, UPPER

STEPS, BATCH, SEEDS = 3000, 256, 5
DATA = torch.tensor(crescents(20_000, np.random.default_rng(99)), dtype=torch.float32)
COARSE = torch.tensor(grid(60)[0], dtype=torch.float32)             # for the exact rule: 3,600 cells
RULES = {"exact": "exact model term", "short": "20 steps from noise", "kept": "kept, 5% restarts",
         "stay": "kept, no restarts", "data": "20 steps from data",
         "score": "score matching", "denoise": "denoising, noise 0.05", "nce": "noise-contrastive"}


def slope(energy, x):
    """dE/dx, kept differentiable so that a loss may contain it."""
    x = x.clone().requires_grad_(True)
    return x, torch.autograd.grad(energy(x).sum(), x, create_graph=True)[0]


def train(rule, seed):
    torch.manual_seed(seed)
    energy, log_Z = Energy(), nn.Parameter(torch.zeros(()))         # only noise-contrastive training uses log_Z
    rng = np.random.default_rng(seed + 1)
    weights = [*energy.parameters(), log_Z]
    opt = torch.optim.Adam(weights, lr=4e-3)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(opt, STEPS)
    chains = noise(BATCH)
    for _ in range(STEPS):
        x = DATA[torch.tensor(rng.integers(0, len(DATA), BATCH))]
        if rule == "exact":
            loss = energy(x).mean() + torch.logsumexp(-energy(COARSE), 0)
        elif rule in ("short", "kept", "stay", "data"):
            if rule == "short":
                start = noise(BATCH)
            elif rule == "data":
                start = x
            elif rule == "stay":                                    # go on from where the last update left the chains
                start = chains
            else:                                                   # the same, but 5% of the chains restart from noise
                start = torch.where(torch.rand(BATCH, 1) < 0.05, noise(BATCH), chains)
            chains = langevin(energy, start, 20)
            loss = energy(x).mean() - energy(chains).mean()
        elif rule == "score":                                       # half the squared slope of log p, plus its divergence
            x, g = slope(energy, x)
            curve = sum(torch.autograd.grad(g[:, i].sum(), x, create_graph=True)[0][:, i] for i in range(2))
            loss = (0.5 * (g ** 2).sum(1) - curve).mean()
        elif rule == "denoise":
            z = torch.randn_like(x)
            _, g = slope(energy, x + 0.05 * z)
            loss = 0.5 * ((0.05 * g - z) ** 2).sum(1).mean()
        else:                                                       # tell data from points spread over the square
            fake = noise(BATCH) * HALF / 2
            logit = lambda q: -energy(q) - log_Z + math.log((2 * HALF) ** 2)
            loss = nn.functional.softplus(-logit(x)).mean() + nn.functional.softplus(logit(fake)).mean()
        opt.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(weights, 10.0)
        opt.step()
        schedule.step()
    return energy, log_Z.item()


if __name__ == "__main__":
    print(f"upper crescent's share: {UPPER} in the true density, {upper_share(DATA):.3f} in the 20,000 training points")
    print(f"{SEEDS} seeds: mean (lowest to highest); KL is in nats, on a 200 x 200 grid")
    print("the last two columns follow 1,000 chains started from noise on the finished energy\n")
    print(f"{'rule':23s} KL from the truth       share in the density    after 20    after 2,000 steps")
    G, _ = grid(60)
    up, low = each_crescent(G)
    saved = {"cells": 60, "half": HALF, "truth": np.round(UPPER * up + (1 - UPPER) * low, 3).tolist(), "rules": {}}
    for rule, name in RULES.items():
        rows, constants, pictures = [], [], []
        for seed in range(SEEDS):
            energy, learned = train(rule, seed)
            log_Z, kl, share = score_on_grid(energy)
            torch.manual_seed(500 + seed)
            x = langevin(energy, noise(1000), 20)
            first = upper_share(x)
            rows.append((kl, share, first, upper_share(langevin(energy, x, 1980))))
            constants.append((learned, log_Z))
            torch.manual_seed(900)
            x, done, chains = noise(300), 0, {}
            for stop in (0, 5, 20, 100, 500, 2000, 10_000):
                x, done = langevin(energy, x, stop - done), stop
                chains[stop] = np.round(x.numpy(), 2).tolist()
            with torch.no_grad():
                density = torch.exp(-energy(COARSE).double() - log_Z)
            pictures.append({"density": np.round(density.numpy(), 3).tolist(), "chains": chains})
        r = np.array(rows)
        span = lambda q: f"{q.mean():.3f} ({q.min():.3f} to {q.max():.3f})"
        print(f"{name:23s} {span(r[:, 0])}  {span(r[:, 1])}  {r[:, 2].mean():.3f}       {r[:, 3].mean():.3f}", flush=True)
        if rule == "nce":
            print("\nnoise-contrastive training, log Z learned and log Z from the grid:", "; ".join(f"{a:.3f}, {b:.3f}" for a, b in constants))
        middle = int(np.argsort(r[:, 0])[SEEDS // 2])               # the lesson draws the run with the median KL
        saved["rules"][rule] = {"runs": np.round(r, 4).tolist(), "shown": middle, **pictures[middle]}
    with open("plane_energies.json", "w") as f:
        json.dump(saved, f, separators=(",", ":"))
