"""Several junctions in a row: one lucky step is not enough.

At each of N junctions the courier goes on (cost 0.01) or leaves (0, the episode ends).
Only going on N times reaches the prize of 1. Adapted from the "deep-sea" example of Osband and others (2019).
python junctions.py            about 1 minute; writes results/junctions.json
"""
import json
import numpy as np

LEAVE, GO_ON = 0, 1


class Junctions:
    """reset and step as in Gymnasium; the observation is the junction number."""
    def __init__(self, n):
        self.n = n

    def reset(self, seed=None):
        self.at = 0
        return self.at, {}

    def step(self, action):
        if action == LEAVE:
            return self.at, 0.0, True, False, {}
        self.at += 1
        arrived = self.at == self.n
        return self.at, -0.01 + (1.0 if arrived else 0.0), arrived, False, {}


def plan(n, seen, value_of_untried):
    """Q for every junction from the moves seen so far. A move never tried is worth `value_of_untried`."""
    q, following = np.zeros((n, 2)), 0.0
    for s in reversed(range(n)):
        for a in (LEAVE, GO_ON):
            if (s, a) not in seen:
                q[s, a] = value_of_untried
            else:
                reward, terminated = seen[s, a]
                q[s, a] = reward + (0.0 if terminated else following)
        following = q[s].max()
    return q


def episodes_to_prize(n, rule, seed, cap):
    """Number of the first episode that reaches the prize, or None after `cap` episodes."""
    env, rng, seen = Junctions(n), np.random.default_rng(seed), {}
    untried = 1.0 if rule == "optimistic plan" else 0.0
    q = plan(n, seen, untried)
    for episode in range(1, cap + 1):
        s, _ = env.reset()
        while True:
            if rule == "coin toss" or (rule == "epsilon 0.1" and rng.random() < 0.1):
                a = int(rng.random() < 0.5)
            else:
                a = int(q[s, 1] > q[s, 0]) if q[s, 1] != q[s, 0] else int(rng.random() < 0.5)
            following, reward, terminated, truncated, _ = env.step(a)
            if (s, a) not in seen:
                seen[s, a] = (reward, terminated)
                q = plan(n, seen, untried)
            s = following
            if terminated or truncated:
                break
        if s == n:
            return episode
    return None


if __name__ == "__main__":
    RUNS, CAP, out = 100, 20000, {}
    print(f"Episodes until the prize is reached for the first time: median of {RUNS} runs (runs without success in {CAP:,} episodes)")
    print("junctions   coin toss, average by formula   coin toss      epsilon 0.1     optimistic plan")
    for n in (2, 4, 6, 8, 10):
        row = {}
        for rule in ("coin toss", "epsilon 0.1", "optimistic plan"):
            x = [episodes_to_prize(n, rule, 9600 + s, CAP) for s in range(RUNS)]
            failed = sum(v is None for v in x)
            row[rule] = {"median": float(np.median([CAP + 1 if v is None else v for v in x])), "failed": failed, "all": x}
        out[n] = row
        cell = lambda r: (f"{r['median']:.0f}" if r["median"] <= CAP else f"over {CAP:,}") + (f" ({r['failed']})" if r["failed"] else "")
        print(f"{n:5d} {2 ** n:20,d} {'':14}{cell(row['coin toss']):14} {cell(row['epsilon 0.1']):17} {cell(row['optimistic plan'])}", flush=True)
    json.dump(out, open("results/junctions.json", "w"))
