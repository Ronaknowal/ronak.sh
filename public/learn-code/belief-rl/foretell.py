"""Learn a belief about the school from past weeks, without ever being told the school.

A record is a set of doors found empty. Each empty door adds its own four numbers to a
common start; a softmax turns the sum into four chances. The only thing scored is what
was seen next: was the tea behind the door that was tried, or not?

    python foretell.py            four ways to collect and score, 20 runs each
"""
import json
import sys
import time
from itertools import combinations

import numpy as np

SHARE = np.array([.4, .3, .2, .1])


def chances(score):
    e = np.exp(score - score.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def exact(empty):
    """Cross out the empty doors and divide by what is left."""
    left = np.where(np.isin(np.arange(4), empty), 0, SHARE)
    return left / left.sum()


def past_weeks(g, weeks, doors):
    """The school of each week, and the order in which its doors would be tried."""
    school = g.choice(4, weeks, p=SHARE)
    if doors == "list":                                   # always 1, 2, 3, 4
        return school, np.tile(np.arange(4), (weeks, 1))
    return school, np.argsort(g.random((weeks, 4)), 1)     # an order drawn beforehand


def train(seeds, fewest=0, doors="drawn", score="next", steps=3000, rate=.05, weeks=64, watch=None):
    """One small belief per seed. Rows of W: the common start, then one row per empty door."""
    gs = [np.random.default_rng(s) for s in seeds]
    runs, line = len(gs), np.arange(weeks)
    W = np.zeros((runs, 5, 4))
    mean, square = np.zeros_like(W), np.zeros_like(W)
    for k in range(steps):
        if watch:
            watch(k, W)
        X, asked, tea = np.zeros((runs, weeks, 5)), np.zeros((runs, weeks, 4)), np.zeros((runs, weeks, 4))
        X[:, :, 0] = 1
        for r, g in enumerate(gs):
            school, order = past_weeks(g, weeks, doors)
            place = np.argsort(order, 1)[line, school]     # how many doors are empty before the tea
            tried = g.integers(fewest, 4, weeks)           # the moment: so many doors tried already
            still = tried <= place                         # the search ends at the tea: no such moment later
            for j in range(3):
                on = j < tried
                X[r, line[on], 1 + order[on, j]] = 1
            if score == "next":                            # only the door that is tried next
                asked[r, line, order[line, tried]] = still
            else:                                          # every door tried in the whole week
                for j in range(4):
                    on = still & (j <= place)
                    asked[r, line[on], order[on, j]] = 1
            tea[r, line, school] = 1
        p = chances(X @ W)
        q = p.clip(1e-9, 1 - 1e-9)
        slope = asked * (q - tea) / (q * (1 - q))          # of -log q for tea, -log(1 - q) for no tea
        slope = p * (slope - (slope * p).sum(2, keepdims=True))
        G = np.einsum("rwi,rwd->rid", X, slope) / weeks
        mean, square = .9 * mean + .1 * G, .999 * square + .001 * G * G
        W -= rate * (1 - k / steps) * (mean / (1 - .9 ** (k + 1))) / (np.sqrt(square / (1 - .999 ** (k + 1))) + 1e-8)
    return W


def belief(W, empty=()):
    x = np.zeros(5)
    x[0] = 1
    x[[1 + d for d in empty]] = 1
    return chances(x @ W)


RECORDS = [c for n in range(4) for c in combinations(range(4), n)]
WAYS = {
    "all moments": dict(),
    "late moments only": dict(fewest=2),
    "list, next door": dict(doors="list"),
    "list, whole week": dict(doors="list", score="week"),
}


def report(seeds):
    out = {}
    for name, how in WAYS.items():
        W = train(seeds, **how)
        start = belief(W)
        # the list never meets most of the 15 records, so its largest error says nothing
        worst = np.max([np.abs(belief(W, c) - exact(c)).max(1) for c in RECORDS], 0)
        one = belief(W, (0,))
        out[name] = dict(start=start.tolist(), after_door_1=one.tolist(), worst=worst.tolist())
        print(f"{name:18s} start " + " ".join(f"{v:.3f}" for v in start.mean(0))
              + "   door 1 empty " + " ".join(f"{v:.3f}" for v in one.mean(0))
              + (f"   largest error, run by run: {worst.min():.3f} to {worst.max():.3f}" if "list" not in name else ""), flush=True)
    return out


if __name__ == "__main__":
    first, runs = (int(v) for v in sys.argv[1:3]) if len(sys.argv) > 2 else (100, 20)
    t = time.process_time()
    print("exact              start 0.400 0.300 0.200 0.100   door 1 empty 0.000 0.500 0.333 0.167")
    result = report(range(first, first + runs))
    if len(sys.argv) > 3:
        json.dump(result, open(sys.argv[3], "w"), indent=1)
    print(f"processor time {time.process_time() - t:.0f} s", file=sys.stderr)
