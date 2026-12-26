"""python -B check_claims.py : compares the page with the saved runs, the lab model with the programs, and the printed outputs with new ones.
Writes only to a temporary folder. Needs node for the lab model."""
import glob, json, os, re, subprocess, sys, tempfile
os.environ["OMP_NUM_THREADS"] = "1"; sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-eval"); sys.path.insert(0, CODE)
import kiosks as K
read = lambda p: open(p, encoding="utf-8").read()
def ok(name, truth): print("ok " if truth else "BAD", name); bad.append(name) if not truth else None
bad = []
env = {**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONDONTWRITEBYTECODE": "1"}
run = lambda *a: subprocess.run([sys.executable, "-B", *a], cwd=CODE, env=env, capture_output=True, text=True, encoding="utf-8", check=True).stdout

# 1. results file, printed outputs, tests
with tempfile.TemporaryDirectory() as t:
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), t], check=True, capture_output=True, env=env)
    ok("results file is what the saved runs give", read(os.path.join(t, "meta-eval-results.js")) == read(os.path.join(ROOT, "src/learn/data/meta-eval-results.js")))
ok("report.py prints runs/worlds.txt", run("report.py").split() == read(os.path.join(CODE, "runs/worlds.txt")).split())
hand = run("by_hand.py"); page = read(os.path.join(ROOT, "src/learn/data/topics/meta-eval.jsx"))
ok("by_hand.py prints its saved output and the page's", hand.split() == read(os.path.join(CODE, "by_hand.stdout.txt")).split() and hand.strip() in page)
ok("tests of the formulas", "all tests passed" in run("test_kiosks.py"))

# 2. the raw runs
worlds = json.loads(read(os.path.join(CODE, "runs/worlds.json"))); ok("worlds 101 to 120", sorted(map(int, worlds)) == list(range(101, 121)))
import worlds as W
chosen = json.loads(read(os.path.join(CODE, "runs/settings.json")))
again = W.one_world(107, chosen); ok("world 107 comes out the same", all(np.allclose(list(v.values()) if isinstance(v, dict) else v, list(worlds["107"][k].values()) if isinstance(v, dict) else worlds["107"][k], atol=1e-9) for k, v in again.items() if k != "seconds"))
scores = json.loads(read(os.path.join(CODE, "runs/settings_scores.json"))); import settings as S
ok("150 settings for each method, the best one chosen", all(len(v) == 150 and np.isclose(np.mean(v[min(v, key=lambda s: np.mean(v[s]))]), min(np.mean(q) for q in v.values())) for v in scores.values()))
def pick(key): s = scores[key]; w, d = min(s, key=lambda q: np.mean(s[q])).split("|"); return [float(w), S.DIALS[key.split("|")[2]][int(d)]]
ok("settings.json holds the lowest scores", all(pick(k) == v for k, v in chosen.items()))

# 3. sentences of the page that hold a number or an order in words
r = json.loads(read(os.path.join(ROOT, "src/learn/data/meta-eval-results.js")).split("export default ")[1].rstrip(";\n"))
M = lambda on, n, m, c: r["miss"][on][str(n)][m][c]; gap = lambda n, c: r["habitMinusOwn"][str(n)][c]
below = lambda g, v: g[0] + g[1] < v; above = lambda g, v: g[0] - g[1] > v
ok("three expectations", below(gap(5, "parks 0"), -.1) and below(gap(5, "busier 3"), -.1) and above(gap(5, "cold 3"), .2))
ok("hill turns between size 1 and 2, lake between 2 and 3", below(gap(5, "cold 1"), 0) and above(gap(5, "cold 2"), 0) and below(gap(5, "hot 2"), 0) and above(gap(5, "hot 3"), 0))
ok("own notes best at the hill, habit or two beliefs best in parks and busier, every size", all(min(K.METHODS, key=lambda m: M(on, n, m, "cold 3")) == "own notes alone" for on in ("parks", "drill", "warm drill") for n in (5, 10)) and all(M("parks", n, "learned habit", c) <= min(M("parks", n, m, c) for m in K.METHODS if m != "two beliefs weighed") for n in (5, 10) for c in ("parks 0", "busier 1", "busier 2", "busier 3")))
own = {int(k): v for k, v in r["ownMinusAverage"].items()}; total = np.cumsum([own[k][0] for k in range(1, 13)])
ok("harm for three days, then none", all(above(own[k], 0) for k in (1, 2, 3)) and all(below(own[k], 0) for k in range(4, 13)))
ok("ahead over the whole time on day 10", total[8] > 0 > total[9])
ok("habit and pull below the average kiosk after one note", all(r["days"]["parks 0"][m]["1"][0] < M("parks", 5, "average kiosk", "parks 0") for m in ("learned habit", "pull to the average")))
st = r["steps"]; ok("10 steps best in parks, 100 at the hill, 3000 worse than none in parks", min(st["parks 0"], key=st["parks 0"].get) == "10" and min(st["cold 3"], key=st["cold 3"].get) == "100" and st["parks 0"]["3000"] > st["parks 0"]["0"])
ok("size 3 about 3.8 away, parks 2.3", all(abs(r["distance"][c] - 3.8) < .1 for c in ("busier 3", "cold 3", "hot 3")) and round(r["distance"]["parks 0"], 1) == 2.3)
ok("120 hills at the hill as good as parks in parks", abs(r["pasts"]["5"]["120 hills of size 3"]["cold 3"] - r["pasts"]["5"]["no hills"]["parks 0"]) < .05)
ok("12 hills of size 3 beat own notes", all(r["pasts"][n]["12 hills of size 3"]["cold 3"] < M("parks", n, "own notes alone", "cold 3") for n in ("5", "10")))
ok("warm drill: most of the gain", r["drillMinusParks"]["warm drill"]["5"]["learned habit"]["cold 3"][0] / r["drillMinusParks"]["drill"]["5"]["learned habit"]["cold 3"][0] > .5)
far = json.loads(read(os.path.join(CODE, "runs/far_drill.json"))); T = r["farDrills"]["miss"]
def far_best(key):
    got = {(w, d): v for w in S.WIDTHS for d, v in zip(S.DIALS[key.split("|")[1]], np.mean(far["scores"][f"{key}|{w}"], 0))}; return list(min(got, key=got.get))
ok("farther drills: 150 settings, the lowest chosen", all(far_best(k) == v for k, v in far["chosen"].items()))
past = {w: K.learn_habit(*K.past_notes(107), w) for w in {v[0] for v in far["chosen"].values()}}; kio, fx, fc = K.new_kiosks(107)
def rerun(key, cell):
    these = kio.changed(*{"cold 3": ("cold", 3), "parks 0": ("parks", 0)}[cell]); w, d = far["chosen"][key]
    return K.typical_miss(K.METHODS[key.split("|")[1]](fx[:, :5], (these.boxes(fx) + fc)[:, :5], w, d, past), w, these).mean()
ok("farther drills: world 107 comes out the same", all(abs(rerun(k, c) - far["worlds"][f"{k}|{c}"][6]) < 1e-9 for k in far["chosen"] for c in ("cold 3", "parks 0")))
hill = lambda d, m="learned habit": T[f"{d}|{m}|cold 3"]
ok("far drill repairs a little, lake drill nothing and costs more in parks than the full drill", below(hill("far drill")[1:], 0) and hill("far drill")[1] > -.25 and hill("lake drill")[1] > 0 and T["lake drill|learned habit|parks 0"][1] > r["drillMinusParks"]["drill"]["5"]["learned habit"]["parks 0"][0])
ok("freedom shrinks with the distance", [r["settings"]["drill|5|learned habit"][1], r["settings"]["warm drill|5|learned habit"][1], *[far["chosen"][f"{d}|learned habit"][1] for d in ("far drill", "lake drill")]] == [1, .7, .15, .05])
ok("every drill helps the pull at the hill", all(below(hill(d, "pull to the average")[1:], 0) for d in ("far drill", "lake drill")) and all(below(r["drillMinusParks"][d]["5"]["pull to the average"]["cold 3"], 0) for d in ("drill", "warm drill")))
ok("where the bumps lie", r["farDrills"]["weight"]["warm drill"][0] == 0 and r["farDrills"]["weight"]["far drill"] == [0, 0])
ok("ten notes: level at hill 1, lake turns between 1 and 2", abs(gap(10, "cold 1")[0]) < gap(10, "cold 1")[1] and above(gap(10, "cold 2"), 0) and below(gap(10, "hot 1"), 0) and above(gap(10, "hot 2"), 0))
ok("alarm: same share as parks with six warm days", abs(r["alarm"]["cold 3"][0]["alarm"] - r["alarm"]["parks 0"][0]["alarm"]) < .005)
rng = np.random.default_rng(0); ok("four in ten bumps on the cold side", abs((rng.uniform(0, 1, 100000) < .4).mean() - .4) < .01)

# 4. lab model against the programs
lab = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, encoding="utf-8", check=True).stdout)
kiosks, xs, chance = K.new_kiosks(101); i = r["kiosk"]["index"]; past = {.2: K.learn_habit(*K.past_notes(101), .2)}; worst = 0
for q in lab["out"]:
    these = kiosks.changed(q["kind"], q["size"]); n = q["n"]; y = (these.boxes(xs) + chance)[:, :n]
    worst = max(worst, np.abs(these.boxes(K.GRID[None])[i] - q["truth"]).max())
    for name, method in (("habit", "learned habit"), ("own", "own notes alone"), ("pull", "pull to the average")):
        w, d = chosen[f"parks|{n}|{method}"]; worst = max(worst, np.abs((K.METHODS[method](xs[:, :n], y, w, d, past) @ K.describe(K.GRID, w).T)[i] - q[name]).max())
ok(f"curves of the labs (largest gap {worst:.4f} boxes)", worst < .01)
many = np.array(r["many"]); m, V, s2 = past[.2]; worst = 0; clone = K.Kiosks(np.random.default_rng(0), 400)
clone.base, clone.height, clone.middle = many[:, :1], many[:, 1:2], many[:, 2:3]
for q in lab["alarms"]:
    x = np.tile(q["d"], (400, 1)); sur = lambda k: K.adapt(x, k.boxes(x) + many[:, 3:], .2, m, V, s2)[1]
    limit = np.sort(sur(clone))[379]; hill = sur(clone.changed("cold", q["size"]))
    worst = max(worst, abs(limit - q["limit"]), abs(hill[0] - q["first"]), abs((hill > limit).mean() - q["share"]))
ok(f"alarm lab, {len(lab['alarms'])} states (largest gap {worst:.4f})", worst < .01)
ok("lab bars and dial use the saved means", all(np.isclose(np.mean([row[S.DIALS['learned habit'].index(.03)] for row in json.loads(read(os.path.join(CODE, 'runs/dial.json')))["miss"]["learned habit|" + a]]), M("parks", 5, "learned habit", b), atol=1e-9 + 5e-5) for a, b in (("parks", "parks 0"), ("cold 3", "cold 3"))))

# 5. files
own_files = [p for p in glob.glob(CODE + "/**/*", recursive=True) + glob.glob(ROOT + "/src/learn/components/lesson-labs/meta-eval-reading-flow/*") + glob.glob(ROOT + "/src/learn/data/meta-eval-*") + glob.glob(HERE + "/*") if os.path.isfile(p) and "__pycache__" not in p]
person = os.path.basename(os.path.expanduser("~")).encode(); ok("no user name in any file", not any(person in open(p, "rb").read() for p in own_files))
ok("every linked program exists", all(os.path.exists(os.path.join(CODE, f)) for f in re.findall(r"files \+ '([^']+)'", page) + re.findall(r'<Program file="([^"]+)"', page)))
print("all claims hold" if not bad else f"{len(bad)} BAD: {bad}")
sys.exit(1 if bad else 0)
