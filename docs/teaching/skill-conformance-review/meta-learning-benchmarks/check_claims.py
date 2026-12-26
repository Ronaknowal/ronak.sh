"""python -B check_claims.py : the lab against Python, the saved results against the runs and the printed output, no stand-in left."""
import glob, json, os, re, subprocess, sys, tempfile
import numpy as np
from scipy.stats import t
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/meta-bench")
sys.path.insert(0, CODE); os.chdir(CODE)
from chart_line import best_score, chance
read = lambda f: open(f, encoding="utf8").read()
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout); r = v["results"]
worst = 0
for b, ways, n, x in v["lines"]:
    p, q = chance(-.2, b, ways), chance(.2, b, ways); w = np.sqrt((p*(1-p) + q*(1-q)) / n)
    worst = max(worst, abs(x["weak"] - p), abs(x["strong"] - q), abs(x["wobble"] - w), abs(x["needed"] / ((1.96 / (q - p))**2 * n * w * w) - 1))
print("line lab, largest difference:", worst); assert worst < 1e-9 and np.allclose(v["best"], [best_score(k) for k in (5, 20, 1e9)])

runs = [json.load(open(f)) for f in sorted(glob.glob("runs/*"))]
assert [x["seed"] for x in runs] == list(range(710, 720)) == r["worlds"]
def ci(x): x = np.array(x, float); return x.mean(), t.ppf(.975, len(x) - 1) * x.std(ddof=1) / np.sqrt(len(x))
near = lambda a, b, tol=6e-4: np.allclose(a, b, atol=tol, rtol=0)
# independent of eye_charts_report.py
for i, f in enumerate(("0.25", "0.5", "1", "1.5")):
    for name in r["scores"]["1 shot"]:
        for e in ("1 shot", "5 shots"): assert near(r["scores"][e][name][i], ci([np.mean(x["A"][f][name][e]) / 75 for x in runs]), 2e-5)
    for name in ("1 pass", "8 passes"): assert r["mistakes"][name][i] == [45000 - sum(x["A"][f][name]["1 shot"]) for x in runs]
for pair, (a, b) in {"close": ("8 passes", "8 passes, other start"), "far": ("linear map", "8 passes")}.items():
    g = {s: np.array([np.array(x["B"][s][a]) - x["B"][s][b] for x in runs]) * 100 for s in ("20", "160")}; whole = g["160"].mean(1)
    logs = np.log(g["20"].std(1, ddof=1) / g["160"].std(1, ddof=1)); m, h = ci(logs)
    assert near(r["charts"][pair]["ratio"], np.exp([m, m - h, m + h])) and near(r["charts"][pair]["spread"], [g[s].std(1, ddof=1).mean() for s in ("20", "160")])
    for s in g: assert near(r["charts"][pair][s], g[s]) and r["charts"][pair]["reversed"][s] == [int((np.sign(q) != np.sign(w)).sum()) for q, w in zip(g[s], whole)]
for name in ("linear map", "8 passes"):
    rows = {}
    for c in ("ordinary", "specks", "negative", "pale"):
        part = [x["A"]["1"] if c == "ordinary" else x["C"][c] for x in runs]
        rows[c] = [100 * (sum(q[name]["1 shot"]) - sum(q["stroke directions"]["1 shot"])) / 45000 for q in part]
    rows["mean"] = np.mean(list(rows.values()), 0)
    for c, g in rows.items(): assert near(r["paper"][name][c]["mean"], ci(g)) and near(r["paper"][name][c]["worlds"], g)
print("results file agrees with the runs")
data = [os.path.join(ROOT, "src/learn/data", n) for n in ("meta-bench-results.js", "meta-bench-signs.js")]; before = [read(n) for n in data]
# written to a temporary folder: this check changes nothing in the repository
with tempfile.TemporaryDirectory() as other:
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), other], check=True, capture_output=True)
    assert before == [read(os.path.join(other, os.path.basename(n))) for n in data]
g = [100 * (sum(x["C"]["pale"]["8 passes"]["5 shots"]) - sum(x["C"]["pale"]["stroke directions"]["5 shots"])) / 45000 for x in runs]
assert near(r["palePaper5"]["mean"], ci(g)) and near(r["palePaper5"]["worlds"], g)
page = read(os.path.join(ROOT, "src/learn/data/topics/meta-bench.jsx"))
for name in ("chart_line", "two_readers"): assert read(name + ".stdout.txt").strip() in page, name
for name in ("chart_line", "average_rank", "two_readers", "eye_charts_report"):
    assert subprocess.run([sys.executable, "-B", name + ".py"], capture_output=True, check=True, text=True, encoding="utf8").stdout == read(name + ".stdout.txt"), name
for name in glob.glob("*") + glob.glob("runs/*") + data + [os.path.join(ROOT, "src/learn/data/topics/meta-bench.jsx")]:
    if os.path.isfile(name) and not name.endswith(".npz"): assert not re.search(r"ronak|TODO|STAND-IN|WOBBLES", read(name)), name
print("programs, printed output and page agree")
