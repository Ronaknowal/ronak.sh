"""python -B make_results.py : writes src/learn/data/reward-shaping-results.js from the saved results of the programs."""
import json, os, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/reward-shaping")
os.chdir(CODE)
sys.path.insert(0, CODE)
from televisions import load, median_interval, BONUSES, KINDS
from count_bonus import median
NAMES = {"none": "none", "count": "count of the cell", "forward": "forward guess", "icm": "small ICM", "rnd": "RND"}
pct = lambda x: f"{100 * x:.0f}"


def share(o):
    m, lo, hi = median_interval(o["late"])
    return f"{pct(m)}% ({pct(lo)} to {pct(hi)})"


tv = {b: {k: {"median": round(float(np.median(load(b, k)["late"])), 4), "runs": np.round(load(b, k)["late"], 4).tolist()} for k in KINDS} for b in BONUSES}
rows = [[NAMES[b]] + [f"{share(load(b, k))}; {(load(b, k)['first'] > 0).sum()} of 20" for k in KINDS] for b in BONUSES]
kinds = {"off": "none", "fresh": "fresh pictures", "few": "few pictures", "remote": "a remote"}
icm = []
for arm, name in (("icm", "learned along the way"), ("icm1000", "1,000 updates beforehand"), ("icm12000", "12,000 updates beforehand")):
    for k in KINDS:
        if arm == "icm1000" and k != "fresh":
            continue
        o = load(arm, k)
        icm.append([name, kinds[k], share(o), f"{np.median(o['test_after']):.2f}" if "test_after" in o else "—"])
t = {k: {w: np.array(v) for w, v in o.items()} for k, o in json.load(open("results/count_bonus.json")).items()}
never = lambda x: f"{(x < 0).sum()} of 100"
later = lambda x: median(x).replace("later", "later")
shaping = [[label, never(t[k]["found"]), later(t[k]["found"])] for k, label in (("score: best values", "best value of the cell"), ("score: rows plus columns", "0.95 to the power of (rows + columns to the ring)"), ("score: stay near the start", "higher near the start"))]
order = [("random 10%", "no bonus, 10% random"), ("random 30%", "no bonus, 30% random"), ("random 100%", "no bonus, all random"), ("bonus at the choice", "bonus at the choice"), ("bonus paid, zero start", "bonus paid, start at 0, greedy"),
         ("bonus paid, random 2%", "bonus paid, start at 0, 2% random"), ("bonus paid, random 10%", "bonus paid, start at 0, 10% random"), ("bonus paid, random 30%", "bonus paid, start at 0, 30% random"),
         ("optimistic start only", "optimistic start, no bonus"), ("optimistic start and bonus", "optimistic start and bonus")]
search = [[label, never(t[k]["found"]), later(t[k]["found"]), never(t[k]["solved"]), later(t[k]["solved"])] for k, label in order]
text = "/* Written by make_results.py from public/learn-code/reward-shaping/results. Do not edit by hand. */\n\n"
for name, value in (("televisions", tv), ("televisionRows", rows), ("icmRows", icm), ("tableRows", {"shaping": shaping, "search": search})):
    text += f"export const {name} = {json.dumps(value, separators=(',', ':'), ensure_ascii=False)};\n"
open(os.path.join(ROOT, "src/learn/data/reward-shaping-results.js"), "w", encoding="utf8", newline="\n").write(text)
print(json.dumps([rows, icm, shaping, search], indent=0, ensure_ascii=False))
