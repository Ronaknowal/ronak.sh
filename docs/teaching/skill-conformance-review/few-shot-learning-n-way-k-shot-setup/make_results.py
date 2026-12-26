"""python -B make_results.py [main world] [spread world] : writes src/learn/data/few-shot-results.js and few-shot-signs.js from the programs' saved runs."""
import base64, glob, json, os, sys
import numpy as np
from scipy.stats import t as student
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/few-shot"); os.chdir(CODE); sys.path.insert(0, CODE)
from glyphs import make_glyphs, split_signs
from spread_parts import parts
import boxes_report, contextlib, io
with contextlib.redirect_stdout(io.StringIO()): import rules_report
MAIN, SPREAD = (int(a) for a in (sys.argv[1:3] or (203, 204)))
load = lambda name: json.load(open(name, encoding="utf8"))
out = {}
six = load(f"runs/six-hundred-{MAIN}.json"); out["six"] = {k: six[k] for k in ("pixels", "untrained", "untrained_other_cards")}
w = load(f"runs/ways-{MAIN}.json"); out["ways"] = {"exact": [round(x, 4) for x in w["exact"]], "dealt": {k: [round(x, 4) for x in v] for k, v in w["dealt"].items()}}
saved = np.load(f"runs/spread-{SPREAD}.npz"); out["spread"] = {}
for name in ("raw pixels", "stroke directions", "trained encoder"):
    for shot in (1, 5):
        a, c = saved[f"{name}, {shot}, accuracy"].astype(float), saved[f"{name}, {shot}, coin"].astype(float)
        out["spread"][f"{name}, {shot}"] = {"mean": round(a.mean(), 4), "v": [float(f"{x:.4g}") for x in parts(a, c, shot)]}
rows = sorted((r for f in glob.glob("runs/boxes-*.json") for r in load(f)), key=lambda r: r["seed"])
out["boxes"] = [[round(r["exact"], 5), round(r["usual"][0], 5), round(r["usual"][1], 5)] for r in rows]
runs = rules_report.runs
def interval(x): x = np.array(x, float); return [round(x.mean(), 4), round(student.ppf(.975, len(x) - 1) * x.std(ddof=1) / len(x) ** .5, 4)]
out["rules"] = {s: {k: interval([np.mean(r["mean"][s][k]) for r in runs]) for k in runs[0]["mean"][s]} for s in runs[0]["mean"]}
out["logistic"] = {k: interval([np.mean(r["logistic"][k]) for r in runs]) for k in runs[0]["logistic"]}
out["shots"] = {k: {n: [round(float(x), 4) for x in np.mean([r["shots"][k]["mean"][n] for r in runs], 0)] for n in runs[0]["shots"]["1"]["mean"]} for k in runs[0]["shots"]}
def tidy(x): return {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else round(float(x), 7)
out["coverage"] = tidy(boxes_report.facts()); out["differences"] = tidy(rules_report.DIFFERENCES)
def write(name, value):
    with open(os.path.join(ROOT, "src/learn/data", name), "w", encoding="utf8", newline="\n") as f:
        f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(value, separators=(",", ":")) + ";\n")
write("few-shot-results.js", out)
# the lab's box: the first family of four signs, then signs 0, 6 and 13 of the other seven test scripts
world = make_glyphs(MAIN); test = split_signs(world)["test"]
chosen = [0, 1, 2, 3] + [20 * s + k for s in range(1, 8) for k in (0, 6, 13)]
ink = np.round(world.images[test[chosen]] / 17).astype(np.uint8).reshape(-1, 400)
write("few-shot-signs.js", {"signs": len(chosen), "writers": 20, "world": MAIN, "numbers": [int(x) for x in test[chosen]], "ink": base64.b64encode((ink[:, ::2] * 16 + ink[:, 1::2]).tobytes()).decode()})
print("written", {k: len(v) for k, v in out.items()})
