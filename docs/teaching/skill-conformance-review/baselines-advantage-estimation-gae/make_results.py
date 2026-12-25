"""python -B make_results.py : writes src/learn/data/gae-results.js from the saved runs."""
import json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
RUNS = os.path.join(ROOT, "public/learn-code/gae"); sys.path.insert(0, RUNS)
from train_trail import ARMS, interval, iqm
def arms(warm):
    tuned, scored = (json.load(open(os.path.join(RUNS, f"{n}_{warm}.json"))) for n in ("steps", "scores"))
    out = []
    for critic, lam in ARMS:
        key = f"{critic} {lam}"; pts = np.array(scored[key]["points"]); low, high = interval(pts)
        out.append(dict(critic=critic, lam=lam, step=tuned[key]["step"], iqm=round(float(iqm(pts)), 6), low=round(float(low), 3), high=round(float(high), 3),
                        carry=round(100 * float(np.mean(np.array(scored[key]["carry"]) > .5)), 1), points=[round(p, 2) for p in pts.tolist()]))
    return out
js = "/* Written by make_results.py from public/learn-code/gae/scores_40.json and scores_0.json. */\n"
js += "export const arms = " + json.dumps(arms(40)) + ";\n"
js += "export const noWarmUp = " + json.dumps([{k: v for k, v in a.items() if k != "points"} for a in arms(0)]) + ";\n"
open(os.path.join(ROOT, "src/learn/data/gae-results.js"), "w", encoding="utf8", newline="\n").write(js)
