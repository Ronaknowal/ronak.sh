"""Five ways to teach the trained base model to follow a stroke map, from a small paired set.

The pairs are 200 training images with their maps, digits 0 to 4 only; the base model has seen
all ten digits. Compared, at the same number of updates, for three seeds (each seed draws its own
pairs, initial weights, batches and noise):
  scratch      a two-channel network (image + map) from random weights
  fine-tune    the base model with a map channel added (its new weights start at zero), all weights trained
  random join  ControlNet with ordinary random 1 x 1 convolutions instead of zero ones
  ControlNet   the locked base, a trainable copy, zero convolutions
  adapter      the locked base and a small network that sees only the map
Judged on the 540 held-out images' maps, digits 0-4 (in the pairs) and 5-9 (not in the pairs)
apart, and without a map. Writes compare.json.
"""
import json
import time

import numpy as np
import torch

from control_core import NAMES, Adapter, ControlNet, UNet, iou, parameters, predictor, sample, stroke_map, train
from ldm_core import Judge, Schedule, as_images, as_pixels, linear_betas, load_digit_splits, rounded

torch.set_num_threads(1)
STEPS = (100, 300, 1000)
pixels, labels, train_idx, val, test = load_digit_splits()
held = np.concatenate([val, test])
images, digits = as_images(pixels), torch.tensor(labels)
sched, judge = Schedule(linear_betas(1000)), Judge(pixels, labels, train_idx)
saved = torch.load("base.pt")
maps, asked = stroke_map(images[held]), digits[held]
prompts = [f"a {NAMES[d]}" for d in asked.tolist()]
seen = asked < 5
SHOW = [int((asked == d).nonzero()[1]) for d in range(10)]          # one held-out image per digit


def load_base():
    base = UNet()
    base.load_state_dict(saved)
    return base


def build(kind):
    """(noise predictor, trained parameters) of one variant."""
    if kind == "scratch":
        net = UNet(channels=2)
        return predictor(net), list(net.parameters())
    if kind == "fine-tune":
        net, weights = UNet(channels=2), dict(saved)
        first = saved["encoder.inp.weight"]
        weights["encoder.inp.weight"] = torch.cat([first, torch.zeros_like(first)], 1)
        net.load_state_dict(weights)
        return predictor(net), list(net.parameters())
    base = load_base().requires_grad_(False)
    side = Adapter() if kind == "adapter" else ControlNet(base, std=0.1 if kind == "random join" else 0.0)
    side.requires_grad_(True)
    return predictor(base, side), list(side.parameters())


def judge_samples(x, with_map):
    p, read = as_pixels(x), None
    read = torch.tensor(judge.digits(p))
    out = {}
    for name, rows in (("seen", seen), ("unseen", ~seen)):
        r = rows.numpy()
        out[name] = {"read": float((read[rows] == asked[rows]).float().mean()),
                     "frechet": judge.frechet(p[r], pixels[held][r])}
        if with_map:
            out[name]["overlap"] = float(iou(stroke_map(x[rows]), maps[rows]).mean())
    return out


start = time.time()
results, pictures = {}, {}
base_eps = predictor(load_base())
x = sample(base_eps, sched, prompts, seed=10)
results["base"] = judge_samples(x, True)
pictures["base"] = [rounded(v, 2) for v in as_pixels(x)[SHOW]]
line = "{:<12} {:>5} {:>4}   {:>6.3f} {:>6.3f}   {:>6.3f} {:>6.3f}   {:>6.2f} {:>6.2f}"
print("                          overlap with map   read as asked     Frechet distance")
print("variant     update seed    0-4    5-9        0-4    5-9        0-4    5-9")
row = results["base"]
print(line.format("base, prompt", 0, "-", *(row[g][m] for m in ("overlap", "read", "frechet") for g in ("seen", "unseen"))))

for kind in ("scratch", "fine-tune", "random join", "ControlNet", "adapter"):
    for seed in (1, 2, 3):
        torch.manual_seed(seed)
        eps, params = build(kind)
        g = torch.Generator().manual_seed(100 + seed)
        few = np.array([i for i in train_idx if labels[i] < 5])
        few = few[torch.randperm(len(few), generator=g)[:200].numpy()]
        few_maps = stroke_map(images[few])

        def evaluate(k):
            x = sample(eps, sched, prompts, maps, seed=10)
            results[f"{kind}|{seed}|{k}"] = judge_samples(x, True)
            row = results[f"{kind}|{seed}|{k}"]
            print(line.format(kind, k, seed, *(row[g][m] for m in ("overlap", "read", "frechet") for g in ("seen", "unseen"))), flush=True)
            if seed == 1:
                pictures[f"{kind}|{k}"] = [rounded(v, 2) for v in as_pixels(x)[SHOW]]

        # one map in ten is blanked, so every variant also practises working without one
        def blanked(x, t, ids, mask, c):
            keep = (torch.rand(len(c), generator=g) >= 0.1).float().view(-1, 1, 1, 1)
            return eps(x, t, ids, mask, c * keep)

        if seed == 1:
            evaluate(0)
        train(blanked, params, sched, images[few], digits[few], steps=max(STEPS), seed=seed, maps=few_maps,
              checkpoints=STEPS, on_checkpoint=evaluate)
        # without a map: a blank map for the two-channel networks, strength 0 for the side networks
        blank = torch.zeros_like(maps)
        off = 1.0 if kind in ("scratch", "fine-tune") else 0.0
        x = sample(eps, sched, prompts, blank, w=off, seed=10)
        results[f"{kind}|{seed}|off"] = judge_samples(x, False)
        if seed == 1:
            pictures[f"{kind}|off"] = [rounded(v, 2) for v in as_pixels(x)[SHOW]]
            results[f"{kind}|size"] = sum(p.numel() for p in params)

print("\nafter 1,000 updates, asked by prompt with the map switched off (range over three seeds)")
print("variant       trained weights   read as asked 0-4    5-9             Frechet 0-4       5-9")
for kind in ("scratch", "fine-tune", "random join", "ControlNet", "adapter"):
    rows = [results[f"{kind}|{s}|off"] for s in (1, 2, 3)]
    cells = []
    for m, d in (("read", 3), ("frechet", 2)):
        for part in ("seen", "unseen"):
            v = [r[part][m] for r in rows]
            cells.append(f"{min(v):.{d}f} to {max(v):.{d}f}")
    print(f"{kind:<12} {results[kind + '|size']:>12,}      " + "   ".join(cells))

with open("compare.json", "w") as f:
    json.dump({"steps": [0, *STEPS], "show": [int(held[i]) for i in SHOW], "maps": [rounded(v.flatten(), 0) for v in maps[SHOW]],
               "real": [rounded(pixels[held][i], 2) for i in SHOW], "pictures": pictures,
               "results": {k: ({p: {m: round(v, 2 if m == "frechet" else 3) for m, v in q.items()} for p, q in r.items()} if isinstance(r, dict) else r) for k, r in results.items()}},
              f, separators=(",", ":"))
print(f"\nsaved compare.json; the run took {(time.time() - start) / 60:.0f} minutes (varies from machine to machine)")
