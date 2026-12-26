"""Both ways of training in ordinary PyTorch, on the processor, in a minute or two. For reading and for trying out.

    python two_ways.py [world] [steps]

One world and one start for each way: a demonstration, not a measurement. The comparison is in runs.py.
"""
import sys

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from deal import card_batches, deal, name_batches
from glyphs import make_glyphs
from score import exam

PAST = 360


def new_encoder():
    layers, incoming = [], 1
    for _ in range(3):
        layers += [nn.Conv2d(incoming, 32, 3, padding=1, bias=False), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2)]
        incoming = 32
    return nn.Sequential(*layers, nn.Flatten())            # 20 x 20 pixels -> 128 numbers


def names_loss(encoder, columns, x, sign):                 # x [120, 1, 20, 20], sign [120]
    scores = columns(encoder(x))                           # [120, 360]: every past sign is a rival
    return F.cross_entropy(scores, sign)


def cards_loss(encoder, x, M, N, K, Q):                    # x: card by card, sign by sign, examples first
    z = encoder(x).view(M, N, K + Q, -1)
    means = z[:, :, :K].mean(2)                            # [M, N, 128]: one mean for each sign of each card
    asked = z[:, :, K:].flatten(1, 2)                      # [M, N * Q, 128]
    scores = -torch.cdist(asked, means).square()           # [M, N * Q, N]: only the card's signs are rivals
    right = torch.arange(N).repeat_interleave(Q).expand(M, -1)
    return F.cross_entropy(scores.flatten(0, 1), right.flatten())


def train(world, way, steps, seed=0, rate=0.004):
    torch.manual_seed(seed)
    encoder, columns = new_encoder(), nn.Linear(128, PAST)
    weights = [*encoder.parameters(), *(columns.parameters() if way == "names" else [])]
    adam = torch.optim.Adam(weights, rate)
    slower = torch.optim.lr_scheduler.CosineAnnealingLR(adam, steps)
    rng, plan = np.random.default_rng(seed), deal(3, 5, 1, 7)
    signs, writers = name_batches(rng, steps) if way == "names" else card_batches(rng, plan, steps)
    for t in range(steps):
        x = torch.as_tensor(world.images[signs[t], writers[t]]).float()[:, None] / 255
        loss = names_loss(encoder, columns, x, torch.as_tensor(signs[t])) if way == "names" else cards_loss(encoder, x, 3, 5, 1, 7)
        adam.zero_grad()
        loss.backward()
        adam.step()
        slower.step()
    return encoder.eval(), loss.item()                     # the stored columns are thrown away


if __name__ == "__main__":
    torch.set_num_threads(1)
    seed, steps = (int(a) for a in (sys.argv[1:3] + ["490", "300"][len(sys.argv) - 1:]))
    world = make_glyphs(seed, writers=40)
    print(f"world {seed}, {steps} steps of 120 drawings, on the processor")
    for way in ("names", "cards"):
        encoder, loss = train(world, way, steps)
        with torch.no_grad():
            table = torch.cat([encoder(torch.as_tensor(part).float()[:, None] / 255) for part in np.split(world.images.reshape(-1, 20, 20), 24)])
        scores = exam(table, world, np.arange(360, 440))
        print(f"trained by {way}: last training loss {loss:.2f}, 5-way 1-shot {scores['5-way 1-shot']:.3f}, 20-way 1-shot {scores['20-way 1-shot']:.3f}")
