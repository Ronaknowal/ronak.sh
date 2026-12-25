"""python -B make_results.py : writes src/learn/data/safe-rl-results.js from the saved runs."""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/safe-rl"))
from results import WORLDS, interval, load, passes
data = load()
tuning = json.load(open(os.path.join(ROOT, "public/learn-code/safe-rl/results/tuning.json")))
kinds = {"charge": "fixed charge", "multiplier": "multiplier", "damped": "with proportional term"}
finals, final_rows, training_rows, check_rows, rule_rows = [], [], [], [], []
ORDER = ["charge", "multiplier", "damped", "free", "shield"]
order = lambda key: (list(WORLDS).index(key[0]), ORDER.index(key[1].split(":")[0]), key[1])
for (world, arm) in sorted(data, key=order):
    d, kind = data[world, arm], arm.split(":")[0]
    lo, hi = interval(d["cost"])
    row = [WORLDS[world], None, f"{d['kept']} of {d['runs']}", f"{d['pallets'].mean():.2f}", f"{d['cost'].mean():.2f} ({lo:.2f} to {hi:.2f})", f"{d['cost'].max():.2f}", f"{d['exploring'].mean():.2f}"]
    if kind in kinds:
        row[1] = kinds[kind]
        finals.append(dict(world=world, title=WORLDS[world], kind=kind, name=kinds[kind], kept=d["kept"], runs=d["runs"], cost=[round(d["cost"].mean(), 4)], all=[round(float(c), 3) for c in d["cost"]]))
        final_rows.append(row)
        rule_rows.append([WORLDS[world], kinds[kind], *(f"{passes(d, x, False).sum()} ({passes(d, x, True).sum()})" for x in (0.5, 0.55, 0.6))])
        lo, hi = interval(d["training"])
        training_rows.append([WORLDS[world], kinds[kind], f"{d['training'].mean():.2f} ({lo:.2f} to {hi:.2f})", f"{d['jams'].mean():,.0f}", f"{d['cost'].std(ddof=1):.3f}"])
    else:
        row[1] = {"free": "no limit", "shield:0": "shield, right meter", "shield:0.3": "shield, meter misses 30%"}[arm]
        lo, hi = interval(d["training"])
        check_rows.append([row[0], row[1], row[2], row[3], f"{d['cost'].mean():.2f}", f"{d['training'].mean():.2f}", f"{d['jams'].mean():,.0f}"])
with open(os.path.join(ROOT, "src/learn/data/safe-rl-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("/* Written by docs/teaching/skill-conformance-review/safe-rl-constrained-mdps/make_results.py from the saved runs. */\n")
    for name, value in (("finals", finals), ("finalRows", final_rows), ("trainingRows", training_rows), ("checkRows", check_rows), ("ruleRows", rule_rows)):
        f.write(f"export const {name} = {json.dumps(value)};\n")
print(len(finals), "arms;", len(data), "groups")
