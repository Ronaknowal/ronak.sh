"""python -B make_results.py : saved runs -> results.json (for readers) and src/learn/data/fast-weights-results.js (for the page)."""
import json, os
from statistics import mean, stdev
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/fast-weights/")
load = lambda n: json.load(open(CODE + "runs/" + n + ".json"))
final, lab, rule, picked = load("final"), load("lab_curves"), load("rule_evening"), load("dials")
T9 = 2.2622
interval = lambda v: [mean(v), mean(v) - T9 * stdev(v) / len(v) ** .5, mean(v) + T9 * stdev(v) / len(v) ** .5]
ways = ("adding", "correcting", "notebook")
B, d = final["correcting"]["B of seed 200"], 8
A = [[.6 ** abs(i - j) for j in range(d)] for i in range(d)]
def gram(m):
    g = [[sum(m[k][i] * m[k][j] for k in range(d)) for j in range(d)] for i in range(d)]
    s = sum(g[i][i] for i in range(d)) / d
    return [[round(v / s, 3) for v in row] for row in g]
steps = final["steps"]
def thin(way):      # mean of 2 neighbouring records (50 steps)
    c = final[way]["curve"]
    return [[round(mean(row[i] for row in c[t:t + 2]), 3) for t in range(0, len(c), 2)] for i in range(10)]
bleeds = [0.6, 0.3, 0.0, -0.3, -0.6]
page = {
    "lab": lab,
    "training": {"steps": steps, "every": 50, "curves": {w: thin(w) for w in ways}, "end": {w: round(mean(final[w]["16"]), 3) for w in ways}},
    "roundness": {"before": gram(A), "after": final["correcting"]["roundness of seed 200"], "largest": max(final["correcting"]["largest error of roundness"])},
    "moved": {"bleeds": bleeds,
              "trained": [[round(e, 4) for e in (final["correcting"]["16"] if b == .6 else final["moved"]["correcting"][str(b)])] for b in bleeds],
              "raw": [round(final["raw"]["correcting at full strength"] if b == .6 else final["moved"]["raw"][str(b)], 4) for b in bleeds],
              "exact": [round(final["exact"]["16"] if b == .6 else final["moved"]["exact"][str(b)], 4) for b in bleeds]}}
page["roundness"]["after"] = [[round(v, 3) for v in r] for r in page["roundness"]["after"]]
page["roundness"]["largest"] = round(page["roundness"]["largest"], 4)
open(os.path.join(ROOT, "src/learn/data/fast-weights-results.js"), "w", encoding="utf8", newline="\n").write(
    "/* Made from the saved runs in public/learn-code/fast-weights/runs. */\nexport default " + json.dumps(page, separators=(",", ":")) + ";\n")
table = {"what": "share of the wish still missing for singers never heard, trained at 16 pairs and bleed 0.6; under each way first with the dials as trained; mean, 95% t interval over ten writers, every writer",
         "chosen": {"rates": final["rate"], "steps": steps},
         **{w: {n: {"interval": [round(v, 4) for v in interval(final[w][n])], "writers": [round(e, 4) for e in final[w][n]]} for n in ("4", "8", "16", "32")} for w in ways},
         "dials picked for each number of pairs": {w: {n: {"interval": [round(v, 4) for v in interval(picked[w][n]["writers"])], "writers": [round(e, 4) for e in picked[w][n]["writers"]],
             "dials": [[round(z, 3) for z in q] for q in picked[w][n]["dials"]]} for n in ("4", "8", "16", "32")} for w in ways},
         "raw voices": final["raw"], "exact key map, correcting": final["exact"], "exact key map, adding": final["exact, adding"], "moved microphones": page["moved"],
         "moved microphones, all ways": {w: {b: round(mean(e), 4) for b, e in final["moved"][w].items()} for w in ways},
         "dials": {w: final[w]["dials"] for w in ways}, "largest error of roundness": final["correcting"]["largest error of roundness"],
         "trained without bleed": final["trained without bleed"], "rule evenings": rule}
json.dump(table, open(CODE + "results.json", "w", newline="\n"), indent=1)
for w in ways: print(w, {n: table[w][n]["interval"] for n in table[w]}, "min/max 16:", min(final[w]["16"]), max(final[w]["16"]))
print(json.dumps({k: table[k] for k in ("chosen", "raw voices", "exact key map, correcting", "exact key map, adding", "moved microphones", "moved microphones, all ways", "dials", "largest error of roundness", "trained without bleed")}, indent=0))
