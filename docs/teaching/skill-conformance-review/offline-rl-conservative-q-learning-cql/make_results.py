"""Write src/learn/data/offline-rl-results.js from the saved runs. Run with python -B from any folder."""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
CODE = ROOT / "public/learn-code/offline-rl"
sys.path.insert(0, str(CODE)); os.chdir(CODE)

import numpy as np
from compare import ARMS, CHOICE_STEPS, MARKS, NAMES, grid, interval, load, rows_of, setting_of
from make_notebooks import count_table, make_notebook

SHORT = dict(zip(ARMS, ("clone", "trips", "plain", "allowed", "cql")))
chosen = json.load(open("runs/chosen.json"))
runs = {}
for name in NAMES:
    runs[name] = {}
    for arm in ARMS:
        mine = rows_of(load(f"chosen-{name}-*"), arm, chosen[name][arm])
        assert [r["seed"] for r in mine] == list(range(2000, 2020))
        runs[name][SHORT[arm]] = {"score": [round(r["score"], 1) for r in mine]}
        if "promise" in mine[0]:
            runs[name][SHORT[arm]].update(promise=[round(r["promise"], 2) for r in mine], value=[round(r["value"], 2) for r in mine])

choosing = {}
for name in ("random", "careful", "mixed"):
    final = load(f"final-{name}-*")
    choosing[name] = []
    for seed in sorted({r["seed"] for r in final}):
        found = {(r["arm"], *setting_of(r)): r for r in final if r["seed"] == seed}
        choosing[name].append([[i, round(r["score"], 2), round(r["promise"], 3) if "promise" in r else None, round(r["fitted"], 6), round(r["rare_share"], 6)]
                               for i, arm in enumerate(ARMS) for r in (found[(arm, *s)] for s in grid(arm, CHOICE_STEPS))])

lengths, long = {}, load("long-*")
for arm in ("plain", "allowed", "cql"):
    lengths[arm] = [[mark, *(round(v, 1) for v in interval([r["score"] for r in sorted(long, key=lambda r: r["seed"]) if r["arm"] == arm and r["updates"] == mark]))] for mark in MARKS]

notebooks = {}
for name in NAMES:
    N, r, T = count_table(make_notebook(name, 2000, 0))
    notebooks[name] = [[int(s), int(a), int(N[s, a]), int(round(r[s, a] * N[s, a]))] + [int(x) for t in np.flatnonzero(T[s, a]) for x in (t, round(T[s, a, t] * N[s, a]))]
                       for s, a in zip(*np.nonzero(N))]

text = "/* Written by make_results.py from the saved runs. Do not edit by hand. */\n"
text += f"export const arms = {json.dumps(['clone', 'best-trips clone', 'plain Q-learning', 'allowed actions', 'CQL'])};\n"
for key, value in (("runs", runs), ("lengths", lengths), ("choosing", choosing), ("notebooks", notebooks)):
    text += f"export const {key} = {json.dumps(value, separators=(',', ':'))};\n"
(ROOT / "src/learn/data/offline-rl-results.js").write_text(text, encoding="utf8", newline="\n")
print(len(text) // 1000, "KB")
