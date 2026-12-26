"""Does the order hold for a network? One training for each world and each of three past sets.

    python encoder.py 300 301 ...        writes runs/encoder-64signs-24passes-<world>.json

64 past signs x 20 drawings, 24 passes with batches of 128 (240 steps), settings of net.py, not tuned
here. The same start for the three past sets of one world. Longer training was not tried. Runs on a
graphics card if there is one; the numbers then differ slightly.
"""
import json
import sys

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from exact import exact_one_shot
from glyphs import make_glyphs, rows_of
from net import make_encoder
from overlaps import EXAM, NEW, past_sets

PASSES = 24
ARMS = ("clean", "same signs", "very drawings")
device = "cuda" if torch.cuda.is_available() else "cpu"


def features(encoder, pictures):
    encoder.eval()
    with torch.no_grad():
        return F.normalize(torch.cat([encoder(block) for block in pictures.split(400)]), dim=1).cpu().numpy()


def train(pictures, labels, seed, passes, rate=2e-3, batch=128):
    """The training loop of net.py, on the chosen device."""
    encoder = make_encoder(seed).to(device)
    namer = nn.Linear(128, int(labels.max()) + 1).to(device)
    steps = len(labels) // batch
    optimiser = torch.optim.Adam([*encoder.parameters(), *namer.parameters()], rate)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, 2 * rate, total_steps=passes * steps)
    encoder.train()
    for _ in range(passes):
        order = torch.randperm(len(labels)).to(device)
        for step in range(steps):
            chosen = order[step * batch:(step + 1) * batch]
            loss = F.cross_entropy(namer(encoder(pictures[chosen])), labels[chosen])
            optimiser.zero_grad()
            loss.backward()
            optimiser.step()
            schedule.step()
    return encoder


def main(seed, passes=PASSES):
    world = make_glyphs(seed, scripts=42, writers=40)
    pictures = torch.as_tensor(world.flat(), device=device).view(-1, 1, 20, 20)
    exam = rows_of(world, EXAM, NEW)[0]
    score = lambda encoder: exact_one_shot(features(encoder, pictures[exam]), np.arange(64), 20, (5, 20))[0].tolist()
    out = {"seed": seed, "passes": passes, "untrained": score(make_encoder(seed).to(device))}
    sets = past_sets(64)
    for name in ARMS:
        rows, labels = rows_of(world, *sets[name])
        out[name] = score(train(pictures[rows], torch.as_tensor(labels, device=device), seed, passes))
    json.dump(out, open(f"runs/encoder-64signs-{passes}passes-{seed}.json", "w"), indent=1)
    print(seed, passes, "passes:", ", ".join(f"{k} {v[0]:.3f}" for k, v in out.items() if isinstance(v, list)), flush=True)


if __name__ == "__main__":
    torch.set_num_threads(1)
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    for seed in map(int, sys.argv[1:]):
        main(seed)
