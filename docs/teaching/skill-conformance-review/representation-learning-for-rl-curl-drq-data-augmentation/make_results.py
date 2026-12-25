"""python -B make_results.py : writes src/learn/data/rl-representation-results.js from the saved runs."""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, ROOT + "/public/learn-code/rl-representation")
from compare import stored_steps
from pond import STARTS
from report import column, matching_arm, with_interval

NAMES = {"true state": "true state", "untrained": "untrained encoder", "mirror": "mirror", "mirror and exchange": "mirror, exchanged"}
matching = matching_arm()
NAMES[matching] = "shift, match 0.1"


def row(set_name, arm, what="last", name=None, minus=None):
    runs = column(set_name, arm, what)
    if minus:
        runs = runs - column(minus[0], minus[1], what)
    mid, low, high = with_interval(runs)
    return dict(name=name or NAMES.get(arm, arm), runs=[round(float(x), 4) for x in runs], mid=round(mid, 4), low=round(low, 4), high=round(high, 4))


random = dict(name="random buttons", at=0.322, c="#a9a397", dash="2 3")
fixed, afresh = dict(name="table, ties fixed once", at=0.373, c="#7dd5e9"), dict(name="table, ties broken at every step", at=0.574, c="#c7a5ee", dash="6 3")
memory = stored_steps([2000])
met = np.intersect1d(np.union1d(memory.state[0], memory.next_state[0]), STARTS)
arms = ["true state", "plain", "shift", "shift, batch 64", "DrQ", matching, "mirror", "mirror and exchange", "untrained"]
plots = {
    "stored": dict(rows=[row("stored", a) for a in arms], refs=[random, fixed, afresh]),
    "seeing": dict(rows=[row("stored", a, "seeing") for a in arms], refs=[dict(name="guessing", at=0, c="#7dd5e9"), dict(name="sees only the duck, or only the berry", at=0.333, c="#c7a5ee", dash="6 3")]),
    "playing": dict(rows=[row("playing", a, w, name=f"{a}, {n}") for a in ("true state", "plain", "shift") for w, n in (("speed", "speed"), ("last", "end"))], refs=[random]),
    "camera": dict(rows=[row("stored", a, w, name=f"{NAMES.get(a, a)}, {n}") for a in ("plain", "shift", "DrQ") for w, n in (("last", "camera still"), ("moved_camera", "moved"))], refs=[random]),
}
index = {int(s): i for i, s in enumerate(STARTS)}
out = ("/* Written by make_results.py from the saved runs of public/learn-code/rl-representation/runs. */\n"
       f"export const REWARDED = {np.flatnonzero(memory.terminated[0]).tolist()};\n"
       f"export const MET = {[index[int(s)] for s in met]};\n"
       f"export const PLOTS = {json.dumps(plots)};\n")
open(ROOT + "/src/learn/data/rl-representation-results.js", "w", encoding="utf8", newline="\n").write(out)
print(int(memory.terminated.sum()), "rewards,", len(met), "pictures")
