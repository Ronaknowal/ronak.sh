"""Bits per pixel of all trained models on the 271 test digits:  python compare.py WEIGHTS_FOLDER"""
import json
import math
import sys

import numpy as np
import torch

from ar_common import LEVELS, bits_per_pixel, load_digit_splits, nats_per_pixel, pixel_histograms, raster
from train import RUNS, data_for, load

torch.set_num_threads(1)
folder, SEEDS = sys.argv[1], (0, 1, 2)
(train, _), _, (test, label) = load_digit_splits()

cost, on_train = {}, {}
for name in RUNS:
    parts, _ = data_for(name)
    seen = (lambda k: parts[k]) if name.endswith("class") else (lambda k: (parts[k][0],))
    models = [load(folder, name, s) for s in SEEDS]
    cost[name] = np.stack([bits_per_pixel(m, *seen(2)) for m in models])
    on_train[name] = np.mean([bits_per_pixel(m, *seen(0)).mean() for m in models])
table = pixel_histograms(train)
alone = -table[torch.arange(64), test].numpy() / math.log(2)

print("bits per pixel, 271 test digits (three seeds each)")
print(f"  {'':20s} mean    lowest-highest seed   training digits   weights")
print(f"  {'even over 17 levels':20s} {math.log2(LEVELS):.3f}")
print(f"  {'each pixel alone':20s} {alone.mean():.3f}")
for name, c in cost.items():
    weights = sum(p.numel() for p in load(folder, name, 0).parameters())
    print(f"  {name:20s} {c.mean():.3f}   {c.mean(1).min():.3f}-{c.mean(1).max():.3f}           {on_train[name]:.3f}             {weights:,}")


def against(a, b):
    """Average difference a - b, per image over seeds, with the standard error over images."""
    d = cost[a].mean(0) - cost[b].mean(0)
    seeds = ", ".join(f"{x:+.3f}" for x in cost[a].mean(1) - cost[b].mean(1))
    print(f"  {a + ' minus ' + b:42s} {d.mean():+.3f} +- {d.std(ddof=1) / math.sqrt(len(d)):.3f}   seed by seed {seeds}")


print("\nchanging one thing (positive: the first one costs more; the +- is over test images)")
against("raster, blind spot", "raster")
against("spread, 64 passes", "raster")
against("spread, 16 passes", "spread, 64 passes")
against("spread, 4 passes", "spread, 64 passes")
against("pyramid, 4 passes", "pyramid, 85 passes")
against("raster, class", "raster")
print("other pairs (these differ in more than one way; the two-stack design was changed after a first")
print("version had scored 1.926 on these test digits, so its lead is not a clean held-out result)")
against("stacked cnn", "two-stack cnn")
against("raster", "two-stack cnn")
against("pyramid, 4 passes", "raster")

print("\nthe class model without being told the class: P(x) = average over the ten labels of P(x | label)")
with torch.no_grad():
    unlabelled = []
    for s in SEEDS:
        model = load(folder, "raster, class", s)
        each = torch.tensor(np.stack([bits_per_pixel(model, test, torch.full_like(label, d)) for d in range(10)])) * 64 * math.log(2)
        unlabelled.append(((math.log(10) - torch.logsumexp(-each, 0)) / (64 * math.log(2))).mean().item())
print(f"  {np.mean(unlabelled):.3f} bits per pixel ({', '.join(f'{u:.3f}' for u in unlabelled)}); a label holds at most log2(10)/64 = {math.log2(10) / 64:.3f}")

with torch.no_grad():
    best = [load(folder, "two-stack cnn", s) for s in SEEDS]
    where = np.mean([nats_per_pixel(m, test).mean(0).numpy() for m in best], 0) / math.log(2)
    first = load(folder, "two-stack cnn", 0)
    picks = [int(np.flatnonzero(label.numpy() == d)[0]) for d in (3, 0, 7)]
    probabilities = first(test[picks]).softmax(-1)
print("\nbits per row of the picture, two-stack cnn against each pixel alone")
for r in range(8):
    print(f"  row {r}: {where[8 * r:8 * r + 8].sum():5.1f} against {alone.mean(0)[8 * r:8 * r + 8].sum():5.1f}")
saves = alone.mean(0) - where
print(f"  whole image: {where.sum():.1f} against {alone.mean(0).sum():.1f}; pixels where the network is worse: {(saves < 0).sum()}")

json.dump({
    "models": {n: [round(float(v), 4) for v in c.mean(1)] for n, c in cost.items()},
    "alone": round(float(alone.mean()), 4),
    "bitsAlone": np.round(alone.mean(0), 3).tolist(), "bitsNetwork": np.round(where, 3).tolist(),
    "scan": [{"label": int(label[i]), "pixels": test[i].tolist(), "p": np.round(p.numpy(), 4).tolist()} for i, p in zip(picks, probabilities)],
}, open("compare.json", "w"), separators=(",", ":"))
