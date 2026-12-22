"""Draw digits from the trained models and measure what the sampling settings trade.

    python sample.py WEIGHTS_FOLDER
"""
import json
import sys
import time

import numpy as np
import torch
from sklearn.linear_model import LogisticRegression

from ar_common import PIXELS, bits_per_pixel, generate, generate_cached, in_groups, load_digit_splits, pyramid_rank, raster, spread
from pyramid import decode, to_maps
from train import load

torch.set_num_threads(1)
folder, SEEDS, N = sys.argv[1], (0, 1, 2), 271
(train, train_y), (valid, _), (test, test_y) = load_digit_splits()
judge = LogisticRegression(C=0.01, max_iter=5000).fit(train.numpy(), train_y.numpy())
BASE36 = "0123456789abcdefg"
short = lambda images: ["".join(BASE36[v] for v in row) for row in images.tolist()]


def distance(a, b):
    """Root mean square difference per pixel, on a 0-1 grey scale, for all pairs."""
    return torch.cdist(a.double(), b.double()) / (16 * PIXELS ** 0.5)


own = distance(test, test).sort(1).values[:, 5]                 # to the fifth nearest other test digit


def measure(images):
    """Sure of a digit; test digits that have a sample nearby; distance to the nearest training digit."""
    sure = (judge.predict_proba(images.numpy()).max(1) >= 0.9).mean()
    covered = (distance(test, images).min(1).values <= own).double().mean().item()
    return np.array([sure, covered, distance(images, train).min(1).values.median().item()])


def row(name, sets):
    m = np.stack([measure(s) for s in sets])
    spread_of = f"   ({', '.join(f'{x:.2f}' for x in m[:, 0])}; {', '.join(f'{x:.2f}' for x in m[:, 1])})" if len(m) > 1 else ""
    print(f"  {name:28s} {m[:, 0].mean():.2f}      {m[:, 1].mean():.2f}       {m[:, 2].mean():.3f}{spread_of}", flush=True)
    return [round(float(v), 4) for v in m.mean(0)]


out = {}
cnns = [load(folder, "two-stack cnn", s) for s in SEEDS]

print("1. Sixty-four passes for one picture (transformer, raster order, batches of 100, one CPU thread)")
former = load(folder, "raster", 0)
began = time.perf_counter()
bits_per_pixel(former, test[:100])
scored = time.perf_counter()
plain, passes = generate(former, raster(), 100)
drawn = time.perf_counter()
fast = generate_cached(former, 100)
print(f"  score 100 given pictures: 1 pass, {scored - began:.2f} s")
print(f"  draw 100 pictures: {passes} passes, {drawn - scored:.2f} s; with a cache {time.perf_counter() - drawn:.2f} s, same pictures: {torch.equal(plain, fast)}")

HEAD = f"  {'':28s} sure      covered    nearest training digit   (sure; covered, seed by seed)"
print(f"\n2. Temperature and top-k: two-stack cnn, {N} samples from each of three seeds")
print(HEAD)
row("training digits (real)", [train[torch.randperm(len(train), generator=torch.Generator().manual_seed(s))[:N]] for s in SEEDS])
print(f"  {'validation digits (real)':28s} {(judge.predict_proba(valid.numpy()).max(1) >= 0.9).mean():.2f}                 {distance(valid, train).min(1).values.median():.3f}")
print(f"  {'test digits (real)':28s} {(judge.predict_proba(test.numpy()).max(1) >= 0.9).mean():.2f}                 {distance(test, train).min(1).values.median():.3f}")
out["temperature"], out["topk"] = [], []
for t in (0.4, 0.6, 0.8, 1.0, 1.2):
    sets = [generate(m, raster(), N, seed=s, temperature=t)[0] for s, m in zip(SEEDS, cnns)]
    out["temperature"].append([t, *row(f"temperature {t}", sets)])
    if t == 1.0:
        out["samples"] = short(sets[0][:20])
    if t == 0.4:
        out["cool"] = short(sets[0][:20])
for k in (2, 3, 5, 9):
    sets = [generate(m, raster(), N, seed=s, top_k=k)[0] for s, m in zip(SEEDS, cnns)]
    out["topk"].append([k, *row(f"top-{k} of 17", sets)])
greedy = [generate(m, raster(), 5, seed=s, top_k=1)[0] for s, m in zip(SEEDS, cnns)]
print(f"  always the likeliest level: {len(torch.unique(greedy[0], dim=0))} different picture(s) in 5 draws; bits per pixel {bits_per_pixel(cnns[0], greedy[0][:1])[0]:.3f}")
print(f"  nearest training digit to it: distance {distance(greedy[0][:1], train).min():.3f}, share of pixels at 0: {(greedy[0][0] == 0).double().mean():.2f}")
out["greedy"] = short(greedy[0][:1])

print(f"\n3. How many pixels are drawn at once: spread order, {N} samples from each of three seeds")
print(HEAD)
for p in (64, 16, 4):
    rank = in_groups(spread(), p)
    sets = [generate(load(folder, f"spread, {p} passes", s), rank, N, seed=s)[0] for s in SEEDS]
    row(f"{p} passes", sets)
for p, rank in ((85, torch.arange(85)), (4, pyramid_rank())):
    raw = [generate(load(folder, f"pyramid, {p} passes", s), rank, N, seed=s)[0] for s in SEEDS]
    sets = [decode(to_maps(x))[-1].flatten(1) for x in raw]
    outside = np.mean([((x < 0) | (x > 16)).double().mean().item() for x in sets])
    row(f"pyramid, {p} passes", [x.clamp(0, 16) for x in sets])
    print(f"  {'':28s} pixels outside 0..16 before clipping: {outside:.2%}")
    if p == 4:
        out["pyramid"] = [[m[i].flatten().tolist() for m in to_maps(raw[0])] for i in range(6)]
        real = [int((test_y == d).nonzero()[0]) for d in (3, 0)]
        from pyramid import encode
        out["pyramidReal"] = [[m[i].flatten().tolist() for m in encode(test[real].view(-1, 8, 8))] for i in range(2)]

print("\n4. Guidance: class model, 27 samples of each digit from each of three seeds")
print("  weight  right class   sure   covered   spread within a class")
wanted = torch.arange(10).repeat_interleave(27)
guided = [load(folder, "raster, class", s) for s in SEEDS]


def inside(images, labels):
    """Mean distance between two pictures of the same class."""
    return float(np.mean([distance(x := images[labels == d], x).sum().item() / (len(x) * (len(x) - 1)) for d in range(10)]))


print(f"  real    {(judge.predict(test.numpy()) == test_y.numpy()).mean():.2f}          {(judge.predict_proba(test.numpy()).max(1) >= 0.9).mean():.2f}             {inside(test, test_y):.3f}   (test digits)")
out["guidance"] = []
for w in (0.0, 1.0, 1.5, 2.0, 3.0, 5.0):
    sets = [generate(m, raster(), 270, label=wanted, guidance=w, seed=s)[0] for s, m in zip(SEEDS, guided)]
    right = [(judge.predict(x.numpy()) == wanted.numpy()).mean() for x in sets]
    m = np.mean([measure(x) for x in sets], 0)
    within = np.mean([inside(x, wanted) for x in sets])
    print(f"  {w:.1f}     {np.mean(right):.2f}          {m[0]:.2f}   {m[1]:.2f}      {within:.3f}   (right, seed by seed: {', '.join(f'{r:.2f}' for r in right)})", flush=True)
    out["guidance"].append([w, *[round(float(v), 4) for v in (np.mean(right), m[0], m[1], within)]])
    if w in (1.0, 3.0):
        out[f"guided{int(w)}"] = short(sets[0][::27])

print("\n5. Finish a picture whose first rows are given (written to samples.json for the lab)")
out["finish"] = []
for d in (3, 0, 7):
    i = int((test_y == d).nonzero()[0])
    for rows in (0, 2, 4, 6):
        for t in (0.4, 1.0, 1.6):
            known = torch.full((6, PIXELS), -1)
            known[:, :8 * rows] = test[i, :8 * rows]
            images, _ = generate(cnns[0], raster(), 6, known=known, seed=7, temperature=t)
            out["finish"].append([d, rows, t, short(images)])
    out.setdefault("given", []).append(short(test[i:i + 1])[0])
print(f"  {len(out['finish'])} settings, 6 pictures each")
json.dump(out, open("samples.json", "w"), separators=(",", ":"))
