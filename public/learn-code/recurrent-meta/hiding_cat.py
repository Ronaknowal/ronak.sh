"""What must survive the end of a day? A cat hides in one of four rooms, the same room for a whole stay.

Each day the sitter looks into rooms until the cat is found; then a new day starts.
One group of networks keeps its memory for the whole stay, the other has it emptied
(with the last look) every time a new day starts.

    python hiding_cat.py
"""
import sys
import time

import torch
import torch.nn.functional as F

from sitter import Sitter, learn, pick

RUNS, STAYS, SEED, ROOMS, LOOKS, STEPS = 5, 256, 100, 4, 12, 400


def stay(net, room, g, looks=LOOKS, best=False, keep=True):
    runs, stays = room.shape
    h, x, rows = net.empty(stays), torch.zeros(runs, stays, ROOMS + 2), []
    for t in range(looks):
        out, h = net.step(x, h)
        logp = torch.log_softmax(out[..., :ROOMS], 2)
        look = pick(logp, g, best)
        found = (look == room).float()
        rows.append((logp, look, found, (out[..., ROOMS] + 0.5) * (looks - t)))
        x = torch.cat([F.one_hot(look, ROOMS).float(), found[..., None], torch.ones(runs, stays, 1)], 2)
        if not keep:                                      # a new day: nothing of yesterday is left
            x, h = x * (1 - found[..., None]), h * (1 - found[..., None])
    return [torch.stack(r, 2) for r in zip(*rows)]


def rooms(runs, stays, g):
    return torch.randint(ROOMS, (runs, stays), generator=g)


def train(keep, steps=STEPS, seed=SEED, runs=RUNS):
    g = torch.Generator().manual_seed(seed)
    net = Sitter(runs, ROOMS + 2, ROOMS, g, memory=16)
    learn(net, lambda n: stay(n, rooms(runs, STAYS, g), g, keep=keep), steps, rate=0.01, trace=0.9, push=0.1)
    return net


@torch.no_grad()
def looks_per_day(net, keep, days=3, stays=2000, looks=60):
    """Mean looks on day 1, 2, 3, and the share of stays in which all these days ended."""
    g = torch.Generator().manual_seed(900)
    found = stay(net, rooms(net.runs, stays, g), g, looks, best=True, keep=keep)[2]
    day = found.cumsum(2) - found
    return [[(day[r] == d).sum(1).float().mean().item() for d in range(days)]
            + [(found[r].sum(1) >= days).float().mean().item()] for r in range(net.runs)]


if __name__ == "__main__":
    start = time.process_time()
    print("looks until the cat is found, mean of 2,000 stays; exact best 2.5, then 1; no memory at all 4")
    for keep, name in ((True, "memory kept for the stay"), (False, "memory emptied every day")):
        net = train(keep)
        torch.save([w.detach() for w in net.weights], f"hiding-{'kept' if keep else 'emptied'}-{STEPS}.pt")
        for r, (a, b, c, done) in enumerate(looks_per_day(net, keep)):
            print(f"{name:<26} run {r + 1}   day 1 {a:.2f}   day 2 {b:.2f}   day 3 {c:.2f}   finished {done:.0%}", flush=True)
    print(f"processor time {time.process_time() - start:.0f} s", file=sys.stderr)
