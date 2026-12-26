"""Train a small encoder for the nearest-average rule and score it before and after, on validation signs of one world.

    python proto_net.py [world]

30 past signs at a time, 1 example and 3 questions each: 120 drawings a step, 300 steps, a few minutes
on one processor thread. A short demonstration with one setting: the encoders on the page trained longer.
"""
import sys

import numpy as np
import torch
import torch.nn.functional as F

from clouds import score
from glyphs import make_glyphs
from net import as_pictures, feats, make_encoder
from runs import SIGNS, deal
from spaces import PAST, W, treat

STEPS, N, K, Q, RATE = 300, 30, 1, 3, 0.004


def prototype_loss(encoder, scale, pictures, N, K, Q):
    """pictures: sign after sign, K examples first, then Q questions."""
    z = F.normalize(encoder(pictures), dim=1).view(N, K + Q, -1)
    c = z[:, :K].mean(1)                                       # [N, d]: the averages
    asked = z[:, K:].reshape(N * Q, -1)
    w, b = 2 * c, -(c ** 2).sum(1)                             # nearest average, written as a linear classifier
    truth = torch.arange(N).repeat_interleave(Q)
    return F.cross_entropy(scale * (asked @ w.T + b), truth)


def train(seed, raw):
    encoder = make_encoder(seed).train()
    scale = torch.nn.Parameter(torch.tensor(10.0))
    optimiser = torch.optim.Adam([*encoder.parameters(), scale], RATE)
    past, rng = as_pictures(raw[:PAST * W]), np.random.default_rng([seed, 9])
    for step in range(STEPS):
        for group in optimiser.param_groups:
            group["lr"] = RATE * min(1, (step + 1) / 30, 2 * (STEPS - step) / STEPS)
        rows = deal(rng, np.arange(PAST), N, K + Q)
        loss = prototype_loss(encoder, scale, past[torch.as_tensor(rows.ravel())], N, K, Q)
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    return encoder


if __name__ == "__main__":
    torch.set_num_threads(1)
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1090
    raw = make_glyphs(seed).flat()
    for name, encoder in (("before", make_encoder(seed)), ("after", train(seed, raw))):
        print(f"world {seed}, {name} training: 20 signs at a time, 5 examples each: {score(treat(feats(encoder, raw)), seed, SIGNS['tune']):.3f}", flush=True)
