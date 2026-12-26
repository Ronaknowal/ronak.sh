"""What training does to the clouds: the two measures of spaces.py for trained encoders.

    python clouds.py <folder with encoders> 400 401 ... 411      -> runs/clouds.json and printed means

The encoders are those of the lesson "Episodic Training": its runs.py saves them. They were trained for
the nearest-average rule on dealt tests of 5 or 60 ways, 1,000 steps of 120 drawings each.
"""
import json
import os
import sys

import numpy as np
import torch

from glyphs import make_glyphs
from net import feats, make_encoder
from rules import averages, nearest_average
from runs import SIGNS, deal
from spaces import along_the_line, directions_in_use, treat


def load(file):
    """Put saved weights into the encoder of net.py: three rounds of convolution, batch norm, ReLU, maximum."""
    saved, encoder = np.load(file), make_encoder(0)
    with torch.no_grad():
        for i in range(3):
            conv, norm = encoder[4 * i], encoder[4 * i + 1]
            for own, name in ((conv.weight, "conv"), (norm.weight, "scale"), (norm.bias, "shift"), (norm.running_mean, "mean"), (norm.running_var, "variance")):
                own.copy_(torch.as_tensor(saved[f"{name}{i}"]))
    return encoder


def score(table, seed, signs, deals=100, N=20, K=5, Q=10):
    rng, right = np.random.default_rng([seed, 5]), 0
    for _ in range(deals):
        rows = deal(rng, signs, N, K + Q)
        c = averages(table[rows[:, :K].ravel()], np.repeat(np.arange(N), K), N)
        right += (nearest_average(table[rows[:, K:].ravel()], c).argmax(1) == np.repeat(np.arange(N), Q)).sum()
    return float(right / (deals * N * Q))


if __name__ == "__main__":
    torch.set_num_threads(1)
    folder, signs, out = sys.argv[1], SIGNS["final"], []
    for seed in map(int, sys.argv[2:]):
        raw = make_glyphs(seed).flat()
        for name, encoder in (("untrained", make_encoder(seed)), ("5 ways", load(os.path.join(folder, f"5-way-tuned-1000-world{seed}.npz"))),
                              ("60 ways", load(os.path.join(folder, f"60-way-tuned-1000-world{seed}.npz")))):
            table = treat(feats(encoder, raw))
            out.append({"world": seed, "trained with": name, "along the line": along_the_line(table, signs), "directions": directions_in_use(table, signs), "average, 5 cards": score(table, seed, signs)})
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "runs", "clouds.json"), "w"))
    for name in ("untrained", "5 ways", "60 ways"):
        mean = lambda key: np.mean([r[key] for r in out if r["trained with"] == name])
        print(f"{name:10s} spread along the line {mean('along the line'):.3f}, directions in use {mean('directions'):4.1f}, 20 signs at a time, 5 examples {mean('average, 5 cards'):.3f}")
