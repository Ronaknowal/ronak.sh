"""Stage two at equal compute: the same noise predictor trained on pixels (1 x 8 x 8) and on the
scaled latents of the f = 4 (4 x 2 x 2) and f = 8 (8 x 1 x 1) autoencoders.

Every model uses the same widths, batch, learning rate, step sampling and seed (which sets the
initial weights too); only the grid differs.
Compute is counted in multiply-adds of the noise predictor (forward and backward, about three
times the forward pass). Checkpoints are sampled with 100 deterministic DDIM steps, three times
with different starting noise, and compared with the 540 held-out images by the Frechet distance
of ldm_core.Judge. Reads autoencoders.pt; writes compare.json,
denoiser_f4.pt (the last f = 4 network, for diffusers_bridge.py) and checkpoints.pt (every
checkpoint of every run, so the results can be checked without training again).
"""
import json
import time

import numpy as np
import torch

from ldm_core import (Autoencoder, Denoiser, Judge, Schedule, as_images, as_pixels, ddim_sample, linear_betas,
                      load_digit_splits, multiply_adds, rounded, train_denoiser)

torch.set_num_threads(4)
pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])
judge = Judge(pixels, labels, train)
sched = Schedule(linear_betas(1000))
weights = torch.load("autoencoders.pt")
x_train = as_images(pixels[train])

grids = {"pixels": None, "f4": (4, 4), "f8": (8, 8)}
data, decoders = {"pixels": x_train}, {"pixels": lambda z: z}
for name, (f, c) in [(k, v) for k, v in grids.items() if v]:
    ae = Autoencoder(f, c)
    ae.load_state_dict(weights[f])
    ae.eval()
    with torch.no_grad():
        mean, _ = ae.encode(x_train)
    first = mean[torch.randperm(len(train), generator=torch.Generator().manual_seed(0))[:128]]
    scale = 1 / float(first.std())
    data[name] = mean * scale
    decoders[name] = (lambda a, s: (lambda z: a.decoder(z / s)))(ae, scale)
    print(f"{name}: latents {tuple(mean.shape[1:])}, scale factor {scale:.4f}, scaled sd {float(data[name].std()):.3f}")

cost = {name: 3 * multiply_adds(d.shape[1], d.shape[2]) * 128 for name, d in data.items()}
print("\nmultiply-adds of one training step (batch 128, forward and backward):")
for name in data:
    ratio = "" if name == "pixels" else f"   ({cost['pixels'] / cost[name]:.1f} times fewer than pixels)"
    print(f"  {name:<7} {cost[name] / 1e6:8.1f} million{ratio}")
print(f"\nthe 540 held-out images themselves: classifier sure (p > 0.9) for {judge.sure(pixels[held]):.3f}")

print("\nFrechet distance between two disjoint random sets of real digits, three draws per size:")
rng = np.random.default_rng(5)
for n in (100, 200, 400, 540, 800):
    pairs = [rng.permutation(len(pixels))[:2 * n] for _ in range(3)]
    fd = [judge.frechet(pixels[p[:n]], pixels[p[n:]]) for p in pairs]
    print(f"  {n:4d} images each: {', '.join(f'{v:.2f}' for v in fd)}")

plan = {"pixels": [500, 1000, 2000, 4000], "f4": [500, 1000, 2000, 4000, 8000, 16000],
        "f8": [500, 1000, 2000, 4000, 8000, 16000]}


def evaluate(name, state):
    net = Denoiser(data[name].shape[1], sched.T)
    net.load_state_dict(state)
    net.eval()
    fds, sure, first = [], [], None
    for s in (10, 11, 12):
        z, _ = ddim_sample(net, sched, len(held), data[name].shape[1:], S=100, generator=torch.Generator().manual_seed(s))
        with torch.no_grad():
            images = as_pixels(decoders[name](z))
        fds.append(judge.frechet(images, pixels[held]))
        sure.append(judge.sure(images))
        first = images if first is None else first
    return fds, sure, first


def train(name, seed, steps, checkpoints):
    """One training run: the seed sets the initial weights and the batches, steps and noise."""
    torch.manual_seed(seed)
    net, states = Denoiser(data[name].shape[1], sched.T), {}
    train_denoiser(net, sched, data[name], steps=steps, seed=seed, checkpoints=set(checkpoints),
                   on_checkpoint=lambda k, weights: states.__setitem__(k, weights))
    for k, weights in states.items():
        saved[f"{name} seed {seed} step {k}"] = weights
    return states


saved = {}                                   # every checkpoint, written to checkpoints.pt
curves, timing = {}, {}
for name in ["pixels", "f4", "f8"]:
    rows = []
    t0 = time.time()
    states = train(name, 1, plan[name][-1], plan[name])
    timing[name] = (time.time() - t0) / plan[name][-1] * 1000
    for k in plan[name]:
        fds, sure, images = evaluate(name, states[k])
        rows.append({"steps": k, "compute": k * cost[name] / 1e12, "fd": rounded(fds, 2), "sure": rounded(sure, 3),
                     "samples": [rounded(v, 2) for v in images[:12]]})
        print(f"{name:<7} step {k:6d}  compute {k * cost[name] / 1e12:7.3f} T multiply-adds  "
              f"Frechet {np.mean(fds):6.2f} (range {min(fds):.2f} to {max(fds):.2f})  sure > 0.9: {np.mean(sure):.3f}")
    curves[name] = rows
    if name == "f4":
        torch.save(states[plan[name][-1]], "denoiser_f4.pt")     # for diffusers_bridge.py

print("\nthe same runs with a second seed (other initial weights, batches and noise), to see how much")
print("training luck moves the numbers; Frechet distance, mean of three samplings:")
repeat = {}
for name, steps in [("pixels", [1000, 2000]), ("f4", [4000, 8000, 16000]), ("f8", [4000, 8000, 16000])]:
    states = train(name, 2, steps[-1], steps)
    for k in steps:
        fds, sure, _ = evaluate(name, states[k])
        repeat[f"{name}:{k}"] = rounded(fds, 2)
        first_seed = next(r for r in curves[name] if r["steps"] == k)
        print(f"{name:<7} step {k:6d}  seed 1: {np.mean(first_seed['fd']):6.2f}   seed 2: {np.mean(fds):6.2f}"
              f" (range {min(fds):.2f} to {max(fds):.2f})")
torch.save(saved, "checkpoints.pt")

print("\nwall-clock time of one training step on this machine (varies from run to run and machine to machine):")
for name in timing:
    print(f"  {name:<7} {timing[name]:6.1f} ms")
with open("compare.json", "w") as out:
    json.dump({"cost": {k: v / 1e6 for k, v in cost.items()}, "curves": curves, "repeat": repeat}, out, separators=(",", ":"))
print("saved compare.json and checkpoints.pt")
