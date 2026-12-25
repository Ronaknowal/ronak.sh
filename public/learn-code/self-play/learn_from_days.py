"""Learn from sampled days. Two switches: how each new self begins, and whom it plays.
python learn_from_days.py fresh all 3 1000 100   -> start, opponents, step size, first seed, number of runs"""
import json, os, sys
import numpy as np
from posts import plans, table

win = table(plans()); PLANS = len(win)
STARTS, WHOM = ["carried", "fresh"], ["present", "half", "all"]


def policy(h):
    """Chances of the 21 plans from their preferences h."""
    e = np.exp(h - h.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def draw(chances, u):
    """One plan for each uniform number u."""
    return (np.cumsum(chances, -1) < u[..., None] * (1 - 1e-12)).sum(-1).clip(0, PLANS - 1)


def train(start, whom, step, seeds, generations=100, updates=40, days=64):
    """Trains len(seeds) independent runs side by side. Returns every saved self: (selves, runs, plans)."""
    arm = 3 * STARTS.index(start) + WHOM.index(whom)
    rngs = [np.random.default_rng([seed, arm]) for seed in seeds]
    runs = np.arange(len(seeds))[:, None]
    h = np.zeros((len(seeds), PLANS))                              # the even draw, in every arm
    selves = [policy(h)]
    for _ in range(generations):
        if start == "fresh": h = np.zeros_like(h)                  # back to the even draw
        first = {"present": len(selves) - 1, "half": len(selves) // 2, "all": 0}[whom]
        pool = np.stack(selves[first:], 1)                         # frozen while this self trains
        for _ in range(updates):
            u = np.stack([rng.random((3, days)) for rng in rngs])
            pi = policy(h)
            mine = draw(pi[:, None].repeat(days, 1), u[:, 0])
            theirs = draw(pool[runs, (u[:, 1] * pool.shape[1]).astype(int)], u[:, 2])
            result = win[mine, theirs]                             # the day is over: nothing comes after it
            better = result - result.mean(1, keepdims=True)
            gradient = -better.mean(1, keepdims=True) * pi         # sum over days of better * grad log pi, divided by days
            np.add.at(gradient, (runs, mine), better / days)
            h = h + step * gradient
        selves.append(policy(h))
    return np.array(selves)


def measure(selves):
    """Per run: gap of the average self, gap of the last self, share of selves that beat the one before."""
    gap = lambda mix: (mix @ win.T).max(1)
    beats = np.einsum("tri,ij,trj->tr", selves[1:], win, selves[:-1]) > 1e-9
    return gap(selves.mean(0)), gap(selves[-1]), beats.mean(0)


if __name__ == "__main__":
    start, whom, step, first, n = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    average, last, beats = measure(train(start, whom, step, range(first, first + n)))
    os.makedirs("runs", exist_ok=True)
    row = dict(start=start, whom=whom, step=step, first=first, average=average.round(5).tolist(), last=last.round(5).tolist(), beats=beats.round(3).tolist())
    json.dump(row, open(f"runs/{start}-{whom}-{step:g}-{first}.json", "w"))
    print(f"{start:8s}{whom:8s} step {step:<5g} average self: mean gap {average.mean():.3f}, {(average <= .15).sum()} of {n} at 0.15 or less; last self: {last.mean():.3f}; beats the one before: {beats.mean():.0%}")
