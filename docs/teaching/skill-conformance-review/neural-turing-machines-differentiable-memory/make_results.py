"""python -B make_results.py : writes src/learn/data/ntm-results.js from the saved runs and traces."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/ntm")
sys.path.insert(0, CODE)
from summarise import load
runs = load(os.path.join(CODE, "runs/final"))
def dots(task, machine, steps=2500):
    rows = [r for (t, m, _, s), r in runs.items() if (t, m, s) == (task, machine, steps)]
    assert len(rows) == 1, (task, machine, steps, len(rows))
    return [[r["nights_right"][n] for n in ("10", "20", "40")] for r in rows[0]]
names = json.load(open(os.path.join(HERE, "arms.json"), encoding="utf8"))       # {figure: [[printed name, task, machine, steps], ...]}
out = {"runs": {figure: [[name, dots(*arm)] for name, *arm in rows] for figure, rows in names.items() if figure not in ("traceRuns", "losses")}}
out["traceRuns"] = names["traceRuns"]
losses = {r["seed"]: r["loss"] for r in runs["copy", "ntm", 0.003, 2500]}
out["losses"] = {name: losses[seed] for name, seed in names["losses"].items()}
keep = {r["id"] for r in names["traceRuns"]}
out["traces"] = [{k: t[k] for k in ("id", "n", "write", "read", "right")} for t in json.load(open(os.path.join(CODE, "runs/traces.json"))) if t["id"] in keep]
text = "/* Written by make_results.py from public/learn-code/ntm/runs. Do not edit. */\nexport default " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n"
open(os.path.join(ROOT, "src/learn/data/ntm-results.js"), "w", encoding="utf8", newline="\n").write(text)
print(len(text), "characters", {k: [(n, len(r)) for n, r in v] for k, v in out["runs"].items()})
