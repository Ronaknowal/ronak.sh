"""python -B make_results.py : writes src/learn/data/meta-pacbayes-results.js from the exact table and the saved runs."""
import glob, json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-pacbayes"); sys.path.insert(0, CODE); os.chdir(CODE)
from bounds import new_task
from dogs import LEARNERS, exact_table
from walks import THREE
t = exact_table(); n = len(LEARNERS); r6 = lambda v: round(float(v), 6)
where = {k: LEARNERS.index(v) for k, v in THREE.items()}
exact = {k: dict(seen=r6(t["mean_seen"][g]), paid=r6(t["mean_paid"][g]), truth=r6(t["truth"][g])) for k, g in where.items()}
walks = json.load(open("runs/more-walks-dogs40000-seed9300.json")); walks["8"] = {k: list(v.values()) for k, v in exact.items()}   # exact for eight
sharp = new_task(t["mean_seen"], t["mean_paid"], 1000, 8, n)[3]
scatter = sorted({(round(float(a), 4), round(float(b), 4), int(l[2] > 0)) for a, b, l in zip(t["truth"], sharp, LEARNERS)})
sizes = []
for f in glob.glob("runs/promises-*.json"):
    r = json.load(open(f))
    if r["kennels"] == 10000: continue
    x = np.median(np.array(r["rows"]).reshape(r["kennels"], 4, 3), 0)[:, :2].round(4).tolist()
    sizes.append(dict(dogs=r["dogs"], root=x[0], sharp=x[1], hidden=x[2], half=x[3]))
sizes.sort(key=lambda r: r["dogs"])
by = {k: [round(float(v), 4) for v in t["by_limit"][g][1:]] for k, g in where.items()}
data = dict(eight=exact, walks=walks, scatter=[list(s) for s in scatter], sizes=sizes, byLimit=by)
out = os.path.join(ROOT, "src/learn/data/meta-pacbayes-results.js")
body = ",\n".join(f"  {k}: {json.dumps(v, separators=(', ', ': '))}" for k, v in data.items())
open(out, "w", encoding="utf8", newline="\n").write("// Written by docs/teaching/skill-conformance-review/pac-bayes-bounds-for-meta-learning/make_results.py from public/learn-code/meta-pacbayes/.\nexport default {\n" + body + "\n};\n")
print(len(scatter), "dots,", len(sizes), "sizes", os.path.getsize(out), "bytes")
