"""Train the base model of the lesson: a text-to-digit noise predictor on 8 x 8 pixels.

It sees all 1,257 training images with prompts such as "a seven" and never sees a stroke map.
Then it is asked for the 540 held-out images' digits by prompt alone, and its samples are compared
with those images' stroke maps: how often does a prompt alone put the ink in the right place?
Writes base.pt, which every other programme of the lesson reads.
"""
import time

import numpy as np
import torch

from control_core import NAMES, UNet, iou, parameters, predictor, sample, stroke_map, train
from ldm_core import Judge, Schedule, as_images, as_pixels, linear_betas, load_digit_splits

torch.set_num_threads(1)
pixels, labels, train_idx, val, test = load_digit_splits()
held = np.concatenate([val, test])
images, digits = as_images(pixels), torch.tensor(labels)
sched, judge = Schedule(linear_betas(1000)), Judge(pixels, labels, train_idx)

torch.manual_seed(0)
base = UNet()
print(f"base model: {parameters(base):,} parameters")
start = time.time()
train(predictor(base), base.parameters(), sched, images[train_idx], digits[train_idx], steps=5000, seed=1)
minutes = (time.time() - start) / 60
torch.save(base.state_dict(), "base.pt")

real, asked = images[held], digits[held]
maps = stroke_map(real)
prompts = [f"a {NAMES[d]}" for d in asked.tolist()]
print(f"ink share of a held-out stroke map: {maps.mean():.3f}")
print("\n540 samples, one per held-out image, asked for by prompt only")
print("guidance   digit read as asked   Frechet   overlap with that image's map")
for s in (1, 2, 4):
    x = sample(predictor(base), sched, prompts, s=s, seed=10)
    p = as_pixels(x)
    print(f"s = {s}      {np.mean(judge.digits(p) == asked.numpy()):.3f}                 {judge.frechet(p, pixels[held]):5.2f}     {iou(stroke_map(x), maps).mean():.3f}")

g = torch.Generator().manual_seed(3)
same, other = [], []
for i in range(len(held)):
    alike = [j for j in torch.randperm(len(held), generator=g).tolist() if j != i]
    same.append(next(j for j in alike if asked[j] == asked[i]))
    other.append(next(j for j in alike if asked[j] != asked[i]))
print("\noverlap between the maps of two real held-out images")
print(f"same digit: {iou(maps, maps[same]).mean():.3f}   different digits: {iou(maps, maps[other]).mean():.3f}")
print(f"\ntraining took {minutes:.0f} minutes (varies from machine to machine)")
