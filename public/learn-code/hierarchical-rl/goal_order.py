"""Added after a review of the lesson: does the ORDER of the extra updates explain what later goals do?

In goals.py every dog learns after a walk, from its last step to its first. The rows of older walks came one by one in random
order, so that arm differed from "later goals" in order as well as in goals. Here the two are taken apart. 10 runs each.
"""
import json
import random
import numpy as np
import goals
from fields import GAMMA, S
from whistle_tables import interval, median

STEPS, M, CUT = 20_000, goals.M, goals.CUT


def run(arm, seed):
    """All dogs walk at random and learn their own goal after each walk. The arm says what is learned besides."""
    rng, t, memory = random.Random(seed), 0, []
    q = [[[0.0] * 4 for _ in range(S)] for _ in range(S)]

    def update(g, s, a, z):
        if s != g:
            q[g][s][a] = 1.0 if z == g else GAMMA * max(q[g][z])

    while t < STEPS:
        s, g = rng.sample(range(S), 2)
        walk = []
        while len(walk) < CUT and s != g:
            a = rng.randrange(4)
            z = goals.MOVE[s][a]
            walk.append((s, a, z))
            s, t = z, t + 1
        for step in walk if arm == "own goal, first step to last" else reversed(walk):
            update(g, *step)
            if arm == "later goals of older walks, random order" and memory:       # drawn just as the older rows are in goals.py
                for _ in range(M):
                    update(*rng.choice(memory))
        if arm == "older walks, whole and backwards":
            for h, old in (rng.choice(memory) for _ in range(M if memory else 0)):
                for step in reversed(old):
                    update(h, *step)
            memory.append((g, walk))
        elif arm == "later goals of older walks, random order":
            memory += [(walk[rng.randrange(i, len(walk))][2], *walk[i]) for i in range(len(walk)) for _ in range(M)]
    return goals.share_arriving(q)


if __name__ == "__main__":
    seeds, saved = range(9301, 9311), {}
    for name, arm in (("own goal, last step to first", "own"), ("4 rows of older walks, random order", "older"), ("4 later goals of this walk", "later")):
        saved[name] = [goals.run(arm, 1.0, seed, STEPS)["share"][-1] for seed in seeds]          # as in goals.py
    for arm in ("own goal, first step to last", "older walks, whole and backwards", "later goals of older walks, random order"):
        saved[arm] = [round(run(arm, seed), 4) for seed in seeds]
    print("share of pairs that arrive after 20,000 steps, median of 10 runs (95% interval)")
    for name, x in saved.items():
        lo, hi = interval(median, np.array(x))
        print(f"  {name:42s} {np.median(x):.3f} ({lo:.3f} to {hi:.3f})")
    a = np.array(saved["later goals of older walks, random order"])
    for other in ("4 rows of older walks, random order", "older walks, whole and backwards"):
        b = np.array(saved[other])
        lo, hi = interval(lambda x, y: median(x) - median(y), a, b)
        print(f"later goals of older walks minus {other}: {median(a) - median(b):.3f} ({lo:.3f} to {hi:.3f})")
    with open("results/goal-order.json", "w") as f:
        json.dump(saved, f, separators=(",", ":"))
