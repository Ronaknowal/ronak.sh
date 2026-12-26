"""What makes the score of a card move: the signs, the examples, or the queries?
Run: python -B spread.py [world]"""
import sys
import numpy as np
import torch
from glyphs import make_glyphs, rows_of, split_signs
from net import feats, train
from rivals import stroke_features
from spread_parts import parts

torch.set_num_threads(1)
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 204
home = make_glyphs(0)                                  # the encoder learns in another world
rows, labels = rows_of(home, split_signs(home)["train"])
encoder = train(home.flat()[rows], labels, seed=0)
world = make_glyphs(seed, scripts=8, writers=100)      # many writers: nearly endless queries
pixels = world.flat()
tables = {"raw pixels": pixels, "stroke directions": stroke_features(pixels), "trained encoder": feats(encoder, pixels, unit_length=True)}
SETS, DEALS = 200, 40


saved = {}
print(f"world {seed}: {SETS} sets of 5 signs, {DEALS} deals of examples for each")
print("spread (standard deviation) that each cause alone gives a card with 15 queries of each sign; intervals: bootstrap over sign sets")
for name, table in tables.items():
    boot = {}
    for shot in (1, 5):
        rng = np.random.default_rng([seed, shot])      # the same cards for all three descriptions
        accuracy, coin = np.empty((SETS, DEALS)), np.empty((SETS, DEALS))
        for g in range(SETS):
            signs = rng.choice(160, 5, replace=False)
            for j in range(DEALS):
                row = signs[:, None] * 100 + np.argsort(rng.random((5, 100)), 1)
                means, asked = table[row[:, :shot]].mean(1), table[row[:, shot:]]
                distance = (asked ** 2).sum(-1)[..., None] + (means ** 2).sum(-1) - 2 * asked @ means.T
                own = distance[np.arange(5), :, np.arange(5)].copy()
                distance[np.arange(5), :, np.arange(5)] = np.inf
                p = (own < distance.min(-1)).mean(1)
                accuracy[g, j], coin[g, j] = p.mean(), (p * (1 - p)).mean()
        v = parts(accuracy, coin, shot)
        again = np.random.default_rng(1)
        boot[shot] = np.array([parts(accuracy[i], coin[i], shot) for i in again.integers(SETS, size=(2000, SETS))])
        total = v[0] + v[1] + v[2] / 15
        sd = np.sqrt([v[0], v[1], v[2] / 15, total])
        span = np.ptp(accuracy, 1)
        print(f"{name:18s} {shot} shot: mean {accuracy.mean():.3f} | signs {sd[0]:.3f} examples {sd[1]:.3f} queries {sd[2]:.3f} all {sd[3]:.3f} | "
              f"shares {v[0] / total:.0%} {v[1] / total:.0%} {v[2] / 15 / total:.0%} | v = {v[0]:.5f} {v[1]:.5f} {v[2]:.5f} | "
              f"same signs, 40 deals: lowest to highest, median {np.median(span):.2f}, largest {span.max():.2f}", flush=True)
        saved[f"{name}, {shot}, accuracy"], saved[f"{name}, {shot}, coin"] = accuracy, coin
    fall = np.quantile(boot[1][:, 1] - boot[5][:, 1], [0.025, 0.975])
    print(f"{'':18s} v_support, 1 shot minus 5 shots: 95% interval {fall[0]:.5f} to {fall[1]:.5f}")
np.savez_compressed(f"runs/spread-{seed}.npz", **{k: v.astype(np.float32) for k, v in saved.items()})
