"""python -B make_results.py : writes src/learn/data/meta-problem-results.js from the programs and their files."""
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/meta-problem"); os.chdir(CODE); sys.path.insert(0, CODE)
import sea, two_loops, walkers
out = {}
rng = np.random.default_rng(9000); _, s, q = walkers.draw_people(rng, 1000)
steps = sorted({int(x) for x in np.r_[0, np.geomspace(1, 3999, 60)]})
for name in ("query", "support"):
    trail = []; two_loops.learn(s, q, score_on=name, trail=trail)
    out["trail_" + name] = [[k, round(trail[k][0], 3), round(trail[k][1], 4)] for k in steps]
rows = []
for line in open("how_many_tasks.stdout.txt", encoding="utf8").read().splitlines()[2:]:
    n = int(line.split()[0]); c = [float(x) for x in re.findall(r"\d+\.\d+", line)]
    rows.append([n, c[0:3], c[3:6], c[6:9], c[9:14]])
out["people"] = rows
out["families"] = {}
for f in ("walkers-1000", "runners-20", "runners-100", "runners-1000"):
    d = json.load(open(f"runs/{f}.json", encoding="utf8"))
    out["families"][f] = {k: [round(x[k], 3) for x in d] for k in ("start_well", "remember", "look_up")}
z = sea.departures(sea.SEA[sea.PAST], sea.SEA[sea.PAST]); t = sea.slope(z)
out["seaTrust"] = round(t, 3)
out["seaPast"] = [[int(y), round(r[sea.SUPPORT].mean(), 2), round(r[sea.QUERY].mean(), 2)] for y, r in zip(sea.YEAR[sea.PAST], z)]
zn = sea.departures(sea.SEA[sea.NEW], sea.SEA[sea.PAST]); e = [sea.errors(zn, k) for k in (t, 1.0, 0.0)]
out["seaNew"] = [[int(y), round(r[sea.SUPPORT].mean(), 2), round(r[sea.QUERY].mean(), 2), *(round(float(k[i]), 2) for k in e)] for i, (y, r) in enumerate(zip(sea.YEAR[sea.NEW], zn))]
with open(os.path.join(ROOT, "src/learn/data/meta-problem-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
