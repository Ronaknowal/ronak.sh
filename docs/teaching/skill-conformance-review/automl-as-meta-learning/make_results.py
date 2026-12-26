"""python -B make_results.py [target.js]: page data from results.json and the saved logbooks. Default target: the page's data file."""
import json, os, re, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/automl-meta"); sys.path.insert(0, CODE)
from worlds import LIBRARY, SETTINGS
from starts import M, PastTable, portfolio
import glob
def load(kind):
    parts = [np.load(f) for f in sorted(glob.glob(os.path.join(CODE, "tables", kind + "-*.npz")))]
    return {k: np.concatenate([p[k] for p in parts]) for k in parts[0].files}
data = json.load(open(os.path.join(CODE, "results.json"), encoding="utf8"))
# how often a difference was below and above zero, read from the printed report
kind = None
for line in open(os.path.join(CODE, "compare_starts.stdout.txt"), encoding="utf8"):
    for start, key in (("Like the past:", "like"), ("Unlike the past, wavy", "wavy"), ("Unlike the past, straight", "straight"), ("Real:", "real")):
        if line.startswith(start): kind = key; data[key]["counts"] = {}
    m = re.match(r"  after +(\d+): (.+ minus .+): .*lower in (\d+), higher in (\d+) of (\d+)", line)
    if m: data[kind]["counts"][f"{m[2]} at {m[1]}"] = [int(v) for v in m.groups()[2:]]
like, wavy = load("like"), load("wavy"); L = like["cv"]; n = len(L)
points = lambda e: [round(float(v), 1) for v in 100 * (e - e.min())]
percent = lambda e: [round(float(v), 1) for v in 100 * e]
data["pastCount"], data["library"], data["single"] = n, LIBRARY, int(L.mean(0).argmin())
data["maps"] = [{"rows": int(like["facts"][i, 0]), "columns": int(like["facts"][i, 1]), "regret": points(L[i])} for i in range(5)]
data["averageMap"] = points(L.mean(0))
# lab 2: the first twelve datasets and twelve settings on a coarse grid (C = 1, 10, 100, 1000; gamma = 0.01, 0.1, 1)
index = lambda c, g: int(np.where((np.isclose(SETTINGS, [c, g])).all(1))[0][0])
cover = [index(c, g) for c in (0, 1, 2, 3) for g in (-2, -1, 0)]
data["coverLab"] = {"settings": cover, "errors": [percent(L[i, cover]) for i in range(12)]}
# lab 3: two exam datasets of each kind, the first ones of the last fold (like, logbook without that fold) and of the wavy group (whole logbook)
rng = np.random.default_rng(4800); fold = np.arange(n) % 5; labs = []
for name, short, kind, i in (("a dataset like the past", "usual 1", like, 4), ("another dataset like the past", "usual 2", like, 9), ("a wavier dataset", "wavier 1", wavy, 0), ("another wavier dataset", "wavier 2", wavy, 1)):
    log = L if kind is wavy else L[fold != 4]; cv = kind["cv"][i]
    orders = {"library": [LIBRARY] + [int(j) for j in rng.permutation(np.delete(np.arange(M), LIBRARY))[:7]], "list": portfolio(log, 8), "table": PastTable(log).order(cv, 8)}
    labs.append({"name": name, "short": short, "orders": orders, "cv": [round(float(v), 4) for v in cv], "fresh": [round(100 * float(v), 2) for v in kind["fresh"][i]]})
data["tryLab"] = labs
# drawing: the best single default against the second try most often taken on wavy datasets, and against its closest companion
first = data["single"]; second = [PastTable(L).order(c, 2)[1] for c in wavy["cv"]]
far = max(set(second), key=second.count); r = np.corrcoef(L.T)[first]; r[first] = -1; close = int(r.argmax())
name = lambda j: "C %g, gamma %g" % (float("%.2g" % 10 ** SETTINGS[j, 0]), float("%.1g" % 10 ** SETTINGS[j, 1]))
data["scatter"] = {"first": name(first), "x": percent(L[:, first]), "panels": [{"name": name(j), "r": round(float(np.corrcoef(L[:, first], L[:, j])[0, 1]), 2), "y": percent(L[:, j])} for j in (close, far)], "secondTaken": second.count(far)}
# leaving the list after bad first tries: read from the printed report, looked at after the results
data["leave"], rule = {}, None
for line in open(os.path.join(CODE, "afterwards.stdout.txt"), encoding="utf8"):
    if "rule: the first" in line: rule = re.search(r"first (\d)", line)[1]
    m = re.match(r"    (.+), (\d+) of (\d+), (past table|search): (.+)", line)
    if m: data["leave"][f"{rule} {m[1]} {m[4]}"] = {"count": [int(m[2]), int(m[3])], "after": [[float(v) for v in re.findall(r"-?\d+\.\d+", part)] for part in m[5].split(";")]}
target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "src/learn/data/automl-meta-results.js")
open(target, "w", encoding="utf8", newline="\n").write("/* Written by a program from the saved runs of the lesson AutoML as Meta-Learning. */\nexport default " + json.dumps(data, separators=(",", ":")) + ";\n")
print("written", os.path.getsize(target), "bytes; scatter", data["scatter"]["first"], [(p["name"], p["r"]) for p in data["scatter"]["panels"]], data["scatter"]["secondTaken"])
