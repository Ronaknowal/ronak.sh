"""python -B make_results.py [out-file]

Builds the page's data module from the final runs and the exact formulas:

    public/learn-code/expdesign/runs/F*.json    written by finals.py
    public/learn-code/expdesign/world.py        exact power, the hand rule, the counting trap

Nothing is rounded here; the page rounds once, where it prints. Without an argument the
module is written to src/learn/data/expdesign-results.js; check_claims.py passes a
temporary file and compares.
"""
import json
import os
import sys

import numpy as np
from scipy import optimize, stats

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "expdesign")
sys.path.insert(0, CODE)
import world as W  # noqa: E402

CELLS = [5, 10, 20, 50, 100, 200]          # lab 2's cells per animal; 0 stands for "unlimited"
SHANK = [0, 5, 10, 20]


def load(name):
    with open(os.path.join(CODE, "runs", name + ".json"), encoding="utf-8") as f:
        return json.load(f)


def build():
    sa, sc, eff = 20.0, 40.0, 15.0
    out = {"world": {"sigmaA": sa, "sigmaC": sc, "effect": eff, "icc": sa ** 2 / (sa ** 2 + sc ** 2)}}
    for k in ("F1", "F2", "F3", "F4", "F5", "F6"):
        out[k] = load(k)["rows"]
    out["anchor"] = load("F5-anchor")
    # Opening: the cell-level test's rate at 3 animals per arm, 50 cells, three ICCs.
    out["handRule"] = {str(icc): float(W.hand_rule(icc, 50)) for icc in (0.05, 0.2, 0.5)}
    # The ceiling: power of the animal-means test against cells per animal (exact).
    out["ceiling"] = [{"nA": n_a, "cells": [{"nC": n_c, "power": float(W.power_between(eff, sa, sc, n_a, n_c))}
                                            for n_c in [2, 5, 10, 20, 50, 100, 200, 500, 1000]],
                       "limit": float(W.power_between(eff, sa, 1e-12, n_a, 1))} for n_a in (3, 6, 10, 20)]
    # Lab 2: every reachable state (animals in all 4..40, cells, design, shank wobble).
    plan = []
    for total in range(4, 41, 2):
        for n_c in CELLS + [0]:
            big = 1e9 if n_c == 0 else n_c
            row = {"animals": total, "nC": n_c,
                   "between": float(W.power_between(eff, sa, sc, total // 2, big)),
                   "within": {str(s): float(W.power_within(eff, s, sc, total, big)) if (s > 0 or n_c > 0) else 1.0 for s in SHANK}}
            plan.append(row)
    out["plan"] = plan
    # F4: is there a shank wobble at which split arms catch up? Exact power at very large wobble.
    out["farWobble"] = [{"animals": t, "sigmaS": s, "within": float(W.power_within(eff, s, sc, t, 20)),
                         "between": float(W.power_between(eff, sa, sc, t // 2, 20, s, shanks=2))}
                        for t in (6, 10, 20) for s in (40.0, 80.0, 160.0)]
    # The counting trap at lab 3's floors (exact).
    out["trap"] = [{"floor": fl, "share": W.detected(fl)[0], "mean": W.detected(fl)[1]}
                   for fl in [round(6 + 0.5 * i, 1) for i in range(19)]]
    # t quantiles for lab 1's intervals.
    out["tq"] = {str(df): float(stats.t.ppf(0.975, df)) for df in range(2, 60)}
    out["opening"] = {"nA": 3, "nC": 50}
    return out


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "src", "learn", "data", "expdesign-results.js")
    data = build()
    text = ("// Written by docs/teaching/skill-conformance-review/"
            "neuroscience-experimental-design-pseudoreplication-and-statistical-power/make_results.py\n"
            "// from public/learn-code/expdesign/runs and world.py. Do not edit by hand.\n"
            f"export const results = {json.dumps(data, separators=(',', ':'))};\n")
    with open(target, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print("wrote", target, len(text), "bytes")
