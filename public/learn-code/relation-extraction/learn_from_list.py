"""Distant labels in ten worlds of each kind. Names are hidden, so each test wording has one answer. Saves every answer."""
import sys
import time

import numpy as np

import learners as L
import questions as Q
import worlds as W

SETTINGS = {"1 in 20": dict(companion_rate=0.05), "1 in 10": dict(companion_rate=0.10),
            "1 in 4": dict(companion_rate=0.25), "scattered": dict(scattered=True)}
RULES = ("right", "distant", "best", "best full weight", "random")

if __name__ == "__main__":
    setting, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])       # worlds first to last - 1
    options = {"words": {f"1 to {n}": L.word_features(n) for n in (2, 3)},
               "frozen": {"": L.frozen_features(np.load(Q.RUNS / "vectors.npz")["hidden"])}}
    start, out = time.time(), {}
    for k in range(first, last):
        train, dev = Q.world("train", k, **SETTINGS[setting]), Q.world("dev", k, **SETTINGS[setting])
        for arm, opts in options.items():
            for rule in RULES:
                b = L.choose(opts, train, dev, rule, seed=k)
                out[f"{arm}|{rule}|{k}|p"] = b["p"][L.PART == "test"]
                out[f"{arm}|{rule}|{k}|cut"] = np.array([b["cut"], b["right_cut"], b["C"]])
        print(f"{setting}, world {k}: {time.time() - start:.0f} s", flush=True)
    np.savez(Q.RUNS / f"worlds-{setting.replace(' ', '-')}-{first}.npz", **out)
