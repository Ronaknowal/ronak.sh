"""python -B make_results.py : writes src/learn/data/hierarchical-rl-results.js from the saved results of the programs."""
import json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/hierarchical-rl")
os.chdir(CODE)
sys.path.insert(0, CODE)
from whistle_tables import LATE, LEARNERS, SETTINGS, load, own, solved, text
NAMES = {"moves": ("moves", "moves"), "moves, replay": ("moves", "moves, walk replayed backwards"), "gates": ("moves and gates", "moves"),
         "gates, replay": ("moves and gates", "moves, walk replayed backwards"), "gates, whole": ("moves and gates", "moves and gates, as a whole"),
         "keep": ("moves and keep going", "moves"), "corners": ("moves and corners", "moves")}
short = lambda x: "more than 60,000" if np.median(x) >= LATE else text(x).replace("60,050", "over 60,000")
of = lambda x: f"{int((x == LATE).sum())} of {len(x)}"
curves = {g: {a: [int((solved(own(g, a)) <= t).sum()) for t in range(0, 60_001, 500)] for a in ("moves", "moves, replay", "gates", "gates, whole")} for g in ("trough", "gate")}
same = [[{"moves": "moves", "looking inside": "moves and gates, looking inside", "whole": "moves and gates, as a whole", "backward replay": "moves, walk replayed backwards"}[n]]
        + [short(solved(load(f"same-{g}-9001"), i)) + "; " + of(solved(load(f"same-{g}-9001"), i)) for g in ("trough", "gate")] for i, n in enumerate(LEARNERS)]
mine = [[*NAMES[a]] + [f"{short(solved(own(g, a)))}; {of(solved(own(g, a)))}" for g in ("trough", "gate")] for a in NAMES]
shares = {a: np.median([r["share"] for r in load(f"goals-{a}-{SETTINGS['goals'][a]}-9201")], 0).round(4).tolist() for a in ("own", "older", "random", "later")}
ending = {m: np.mean(load(f"option-critic-{m}"), 0)[::10, 1].round(4).tolist() for m in ("0.0", "0.01", "0.05")}
out = "/* Written by make_results.py from public/learn-code/hierarchical-rl/results. Do not edit by hand. */\n\n"
for name, value in (("waits", load("waits")), ("solvedCurves", curves), ("sameRows", same), ("ownRows", mine), ("shares", shares), ("ending", ending)):
    out += f"export const {name} = {json.dumps(value, separators=(',', ':'), ensure_ascii=False)};\n"
open(os.path.join(ROOT, "src/learn/data/hierarchical-rl-results.js"), "w", encoding="utf8", newline="\n").write(out)
print(json.dumps(same, indent=0), json.dumps(mine, indent=0))
