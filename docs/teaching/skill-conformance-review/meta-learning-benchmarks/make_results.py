"""python -B make_results.py [other folder] : writes src/learn/data/meta-bench-results.js (from the saved worlds) and meta-bench-signs.js (drawings of world 710)."""
import base64, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/meta-bench"); OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "src/learn/data")); os.chdir(CODE); sys.path.insert(0, CODE)
import eye_charts_report as R
from charts import CHARTS, altered, same_signs
from glyphs import split_signs

def pair(x, digits=5): m, h = R.interval(x); return [round(float(m), digits), round(float(h), digits)]
def rows(x, digits=3): return [round(float(v), digits) for v in x]
FACTORS, EXAMS = ("0.25", "0.5", "1", "1.5"), ("1 shot", "5 shots")
READERS = list(R.runs[0]["A"]["1"])
out = {"worlds": [r["seed"] for r in R.runs], "scores": {e: {k: [pair(R.scores("A", f, k, e)) for f in FACTORS] for k in READERS} for e in EXAMS}}
def gap(one, two, f, e="1 shot"): return 100 * (R.scores("A", f, one, e) - R.scores("A", f, two, e))
out["gaps"] = {f"{one} - {two}": {e: [{"mean": pair(gap(one, two, f, e), 4), "worlds": rows(gap(one, two, f, e))} for f in FACTORS] for e in EXAMS}
               for one, two in (("8 passes", "1 pass"), ("8 passes", "stroke directions"), ("linear map", "stroke directions"), ("linear map", "8 passes"))}
out["mistakes"] = {k: [[int(round(R.ASKED * (1 - v))) for v in R.scores("A", f, k)] for f in FACTORS] for k in ("1 pass", "8 passes")}
out["charts"] = {}
for name in R.PAIRS:
    small, large, ratio = R.spread_ratio(name)
    out["charts"][name] = {"20": [rows(r) for r in R.chart_gaps(name, 20)], "160": [rows(r) for r in R.chart_gaps(name, 160)], "spread": [round(float(small.mean()), 3), round(float(large.mean()), 3)],
                           "ratio": rows(ratio), "reversed": {s: [int(v) for v in R.reversals(name, int(s))] for s in ("20", "160")}}
paper = {k: {c: R.on_paper(c, k) for c in CHARTS} for k in ("linear map", "8 passes", "stroke directions")}
out["paperScores"] = {k: {c: pair(v) for c, v in d.items()} for k, d in paper.items()}
out["paper"] = {}
for k in ("linear map", "8 passes"):
    g = {c: 100 * (paper[k][c] - paper["stroke directions"][c]) for c in CHARTS}; g["mean"] = np.mean(list(g.values()), 0)
    out["paper"][k] = {c: {"mean": pair(v, 4), "worlds": rows(v)} for c, v in g.items()}

out["palePaper5"] = (lambda g: {"mean": pair(g, 4), "worlds": rows(g)})(100 * (R.on_paper("pale", "8 passes", "5 shots") - R.on_paper("pale", "stroke directions", "5 shots")))

def write(name, value):
    with open(os.path.join(OUT, name), "w", encoding="utf8", newline="\n") as f:
        f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(value, separators=(",", ":")) + ";\n")
write("meta-bench-results.js", out)

# Drawings: world 710. The first sign of each of the first six new scripts, by writers 0, 1, ... 5, on four strengths of the hands;
# then the first three of them on the three altered papers; then for the episode the same three signs by writers 6 to 9.
worlds = same_signs(710, (1, 0.25, 0.5, 1.5), scripts=62); test = split_signs(worlds[0], 18, 4, 40)["test"]
signs = [int(test[20 * i]) for i in range(6)]; order = [worlds[1], worlds[2], worlds[0], worlds[3]]
pictures = [w.images[s, i] / 255 for w in order for i, s in enumerate(signs)]
rng = np.random.default_rng(710); base = np.array([worlds[0].images[s, i] / 255 for i, s in enumerate(signs[:3])], np.float32).reshape(3, 400)
for c in CHARTS[1:]: pictures += list(altered(base, c, rng).reshape(3, 20, 20))
pictures += [worlds[0].images[s, w] / 255 for s in signs[:3] for w in (6, 7, 8, 9)]
ink = np.round(np.array(pictures) * 15).astype(np.uint8).reshape(-1, 400)
write("meta-bench-signs.js", {"world": 710, "numbers": signs, "count": len(ink), "ink": base64.b64encode((ink[:, ::2] * 16 + ink[:, 1::2]).tobytes()).decode()})
print("written", len(R.runs), "worlds,", len(ink), "drawings")
