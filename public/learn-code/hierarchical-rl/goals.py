"""One table for every goal of the four fields: which other goals should a step be used for?

    python goals.py later 0.5 9201 30        arms: own, older, random, later, all
"""
import json
import os
import random
import sys
import numpy as np
from fields import GAMMA, NEXT, S

CUT, STEPS, CHECK, M = 50, 40_000, 1_000, 4        # M: extra rows or goals for each step
MOVE = [[int(z) for z in row] for row in NEXT]


def share_arriving(q):
    """Share of all pairs (start, goal) for which the greedy path arrives within 50 steps."""
    q = np.array(q)
    best, known = q.argmax(2), q.max(2) > 0
    goal, at = np.arange(S)[:, None], np.tile(np.arange(S), (S, 1))
    for _ in range(CUT):
        go = (at != goal) & known[goal, at]
        at = np.where(go, NEXT[at, best[goal, at]], at)
    return float((at == goal)[~np.eye(S, dtype=bool)].mean())


def run(arm, epsilon, seed, steps=STEPS):
    rng = random.Random(seed)
    q = [[[0.0] * 4 for _ in range(S)] for _ in range(S)]        # q[g][s][a]
    memory, curve, t, updates, check = [], [], 0, 0, CHECK

    def update(g, s, a, z):
        """Reward and end are worked out for the goal g of this row. A cut is not an end: the value of z is kept."""
        nonlocal updates
        if s != g:                                               # standing on the goal already: nothing to learn
            terminated = z == g
            q[g][s][a] = 1.0 if terminated else GAMMA * max(q[g][z])
            updates += 1

    while t < steps:
        s, g = rng.sample(range(S), 2)
        walk = []
        while len(walk) < CUT and s != g:
            row = q[g][s]
            top = max(row)
            if top == 0 or rng.random() < epsilon:
                a = rng.randrange(4)
            else:
                a = rng.choice([i for i in range(4) if row[i] == top])
            z = MOVE[s][a]
            walk.append((s, a, z))
            s, t = z, t + 1
        for i in range(len(walk) - 1, -1, -1):
            s_, a_, z_ = walk[i]
            update(g, s_, a_, z_)
            if arm == "older" and memory:                        # rows of older walks, each with its own goal
                for _ in range(M):
                    update(*rng.choice(memory))
            elif arm == "random":
                for _ in range(M):
                    update(rng.randrange(S), s_, a_, z_)
            elif arm == "later":                                 # cells reached from this step on
                for _ in range(M):
                    update(walk[rng.randrange(i, len(walk))][2], s_, a_, z_)
            elif arm == "all":
                for h in range(S):
                    update(h, s_, a_, z_)
        if arm == "older":
            memory += [(g, *step) for step in walk]
        while check <= min(t, steps):
            curve.append(round(share_arriving(q), 4))
            check += CHECK
    return {"seed": seed, "share": curve, "updates": round(updates / t, 2)}


if __name__ == "__main__":
    arm, epsilon, seed, runs = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    rows = [run(arm, epsilon, s, 5_000 if arm == "all" else STEPS) for s in range(seed, seed + runs)]
    folder = os.environ.get("RESULTS", "results")
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/goals-{arm}-{epsilon}-{seed}.json", "w") as f:
        json.dump(rows, f, separators=(",", ":"))
    at = lambda n: np.median([r["share"][n // CHECK - 1] for r in rows if len(r["share"]) >= n // CHECK] or [np.nan])
    print(arm, epsilon, "median share at 2,000, 5,000, 20,000, 40,000 steps:", *(round(at(n), 3) for n in (2000, 5000, 20000, 40000)),
          "updates a step", np.mean([r["updates"] for r in rows]).round(2), flush=True)
