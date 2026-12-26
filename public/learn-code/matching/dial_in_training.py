"""Learn a likeness with the loss of the vote itself, with the dial at 1, at 0.1, or learned.

    python dial_in_training.py 990 1 600 .001            world, tau (1, 0.1 or learned), steps, rate; add `test` for test signs
    python dial_in_training.py untrained 910             the same exam for the five descriptions, nothing trained

A linear map turns 200 stroke numbers into 40; the likeness is a cosine. Training cards have 15
signs with one example and 7 questions each, dealt from past signs. The score is exact: the mean
over every possible 5-way (and 20-way) 1-shot card, so tau plays no part in it.
"""
import json
import sys
import time

import numpy as np
import torch
import torch.nn.functional as F

from exact import exact_one_shot
from signs import PAST, TEST, VALIDATION, W, tables

torch.set_num_threads(1)
WAYS, ASKED = 15, 7


def run(world, dial, steps, rate, test):
    began = time.time()
    x = torch.tensor(tables(world)["stroke directions"], dtype=torch.float32)
    start = torch.Generator().manual_seed(world)
    weights = (torch.randn(200, 40, generator=start) / 40 ** .5).requires_grad_()
    learned = dial == "learned"
    log_sharp = torch.tensor(np.log(10. if learned else 1 / float(dial)), dtype=torch.float32, requires_grad=learned)
    adam, rng, losses = torch.optim.Adam([weights] + [log_sharp] * learned, rate), np.random.default_rng([world, 6]), []
    for step in range(steps):
        for group in adam.param_groups:
            group["lr"] = rate * min((step + 1) / (steps / 10), .5 * (1 + np.cos(np.pi * step / steps)))
        chosen = rng.choice(PAST, WAYS, replace=False)
        hands = np.argsort(rng.random((WAYS, W)), 1)[:, :1 + ASKED]
        z = F.normalize(x[torch.tensor(chosen[:, None] * W + hands)] @ weights, dim=-1)
        cosine = z[:, 1:].reshape(-1, 40) @ z[:, 0].T
        loss = F.cross_entropy(cosine * log_sharp.exp(), torch.arange(WAYS).repeat_interleave(ASKED))
        adam.zero_grad()
        loss.backward()
        adam.step()
        losses.append(loss.item())
    z = F.normalize(x @ weights.detach(), dim=-1).numpy()
    five, twenty = exact_one_shot(z, TEST if test else VALIDATION, W, [5, 20])[0]
    return dict(world=world, dial=dial, steps=steps, rate=rate, test=test, loss=float(np.mean(losses[-100:])), tau=float((-log_sharp).exp()),
                right=[float(five), float(twenty)], seconds=round(time.time() - began))


def untrained(world):
    return {name: [float(v) for v in exact_one_shot(x, TEST, W, [5, 20])[0]] for name, x in tables(world).items()}


if __name__ == "__main__":
    if sys.argv[1] == "untrained":
        with open("runs/dial-untrained.jsonl", "a") as file:
            file.write(json.dumps({"world": int(sys.argv[2]), "right": untrained(int(sys.argv[2]))}) + "\n")
        sys.exit()
    test = "test" in sys.argv[5:]
    result = run(int(sys.argv[1]), sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), test)
    print(json.dumps(result), flush=True)
    with open(f"runs/dial-{'test' if test else 'tune'}.jsonl", "a") as file:
        file.write(json.dumps(result) + "\n")
