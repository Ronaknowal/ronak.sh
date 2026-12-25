"""The tables of the lesson, from the saved results. No training. python tables.py"""
import json
from math import comb
from pathlib import Path

import numpy as np
from compare import joined, load, value0

SIZES = (100, 200, 300, 1000, 3000)
ARMS = ("allowed_actions", "iql", "cql", "one_step", "best_trips", "clone")


def exact_interval(k, n):
    """95% interval of a count (Clopper and Pearson), by halving."""
    tail = lambda p, ks: sum(comb(n, i) * p ** i * (1 - p) ** (n - i) for i in ks)
    def solve(f):
        low, high = 0.0, 1.0
        for _ in range(60):
            mid = (low + high) / 2
            low, high = (mid, high) if f(mid) else (low, mid)
        return low
    return (0.0 if k == 0 else 100 * solve(lambda p: tail(p, range(k, n + 1)) < 0.025),
            100.0 if k == n else 100 * solve(lambda p: tail(p, range(k + 1)) > 0.025))


def bootstrap(x, seed=0, draws=10000):
    rng = np.random.default_rng(seed)
    return np.percentile(np.asarray(x, float)[rng.integers(len(x), size=(draws, len(x)))].mean(1), [2.5, 97.5])


def summary():
    out = {}
    for n in SIZES:
        data, gate = load(f"final-{n}.json"), None
        for arm in ARMS:
            choices = data["arms"][arm]["choices"]
            j, v = joined(choices), value0(choices)
            row = {"setting": data["arms"][arm]["setting"], "joined": int(j.sum()), "interval": exact_interval(int(j.sum()), len(j)),
                   "mean_value": float(v.mean()), "value_interval": bootstrap(v), "gets_nothing_like_1": int((v < 0.999).sum())}
            if arm == "allowed_actions":
                gate = j
            else:
                d = j.astype(int) - gate
                row["minus_gate"], row["minus_gate_interval"] = int(d.sum()), 100 * bootstrap(d)
            out[n, arm] = row
    return out


if __name__ == "__main__":
    table = summary()
    print("barrels  arm              setting                              joined of 100     minus allowed actions   mean value from month 0")
    for (n, arm), r in table.items():
        setting = ", ".join(f"{k} {v}" for k, v in r["setting"].items()) or "none"
        less = "" if "minus_gate" not in r else f"{r['minus_gate']:+4} ({r['minus_gate_interval'][0]:+.0f} to {r['minus_gate_interval'][1]:+.0f})"
        print(f"{n:5}  {arm:16} {setting:32} {r['joined']:4} ({r['interval'][0]:3.0f} to {r['interval'][1]:3.0f})   {less:20}"
              f" {r['mean_value']:.2f} ({r['value_interval'][0]:.2f} to {r['value_interval'][1]:.2f}), below 1 in {r['gets_nothing_like_1']}")
    for n in SIZES:
        one = {arm: joined(load(f"final-{n}.json")["arms"][arm]["choices"]).astype(int) for arm in ("iql", "cql")}
        low, high = 100 * bootstrap(one["iql"] - one["cql"])
        print(f"{n:5}  IQL minus CQL: {(one['iql'] - one['cql']).sum():+} of 100 ({low:+.0f} to {high:+.0f})")
    at_the_fair = {n: sum(c[0] > 1 for c in load(f"final-{n}.json")["arms"]["best_trips"]["choices"]) for n in SIZES}
    print("best trips: notebooks whose policy goes to a fair in month 0:", at_the_fair)
    print("months without lines in the 100 notebooks:", {n: load(f"final-{n}.json")["months_without_lines"] for n in SIZES})
