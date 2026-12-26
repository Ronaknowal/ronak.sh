"""python -B make_results.py [other folder] : writes src/learn/data/meta-eval-results.js from the saved runs."""
import json, os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-eval"); OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "src/learn/data"))
sys.path.insert(0, CODE); sys.dont_write_bytecode = True
import report as R, kiosks as K, worlds as W

worlds = R.load(); r = lambda v, d=4: round(float(v), d)
mean = lambda key, part=0: r(R.values(worlds, key, part).mean())
cells = [f"{k} {s}" for k, s in W.CELLS]
def gap(a, b, pa=0, pb=0):
    d = R.values(worlds, a, pa) - R.values(worlds, b, pb); m, h = R.interval(d)
    return [r(m), r(h), int((d < 0).sum())]
out = {"worlds": len(worlds), "distance": {c: mean(c + "|distance") for c in cells}, "outside": {c: mean(c + "|outside") for c in cells}}
for part, name in enumerate(("miss", "harmed", "worst")):
    out[name] = {on: {k: {m: {c: mean(f"{c}|{k}|{on}|{m}", part) for c in cells} for m in K.METHODS} for k in (5, 10)} for on in ("parks", "drill", "warm drill")}
out["pasts"] = {k: {p: {c: mean(f"{c}|{k}|past with {p}") for c in cells} for p in ("no hills", *W.PASTS)} for k in (5, 10)}
out["habitMinusOwn"] = {k: {c: gap(f"{c}|{k}|parks|learned habit", f"{c}|{k}|parks|own notes alone") for c in cells} for k in (5, 10)}
out["drillMinusParks"] = {on: {k: {m: {c: gap(f"{c}|{k}|{on}|{m}", f"{c}|{k}|parks|{m}") for c in ("parks 0", "busier 3", "cold 2", "cold 3", "hot 3")} for m in K.METHODS} for k in (5, 10)} for on in ("drill", "warm drill")}
out["pullMinusOwn"] = {k: {c: gap(f"{c}|{k}|drill|pull to the average", f"{c}|{k}|drill|own notes alone") for c in ("parks 0", "busier 3", "cold 2", "cold 3", "hot 3")} for k in (5, 10)}
out["days"] = {c: {m: {k: [mean(f"{c}|day {k}|{m}"), mean(f"{c}|day {k}|{m}", 1)] for k in W.CURVE_DAYS} for m in ("own notes alone", "pull to the average", "learned habit")} for c in ("parks 0", "cold 3")}
out["ownMinusAverage"] = {k: gap(f"parks 0|day {k}|own notes alone", "parks 0|5|parks|average kiosk") for k in range(1, 13)}
out["steps"] = {c: {s: mean(f"{c}|steps {s}") for s in W.CURVE_STEPS} for c in ("parks 0", "cold 3")}
out["alarm"] = {c: [{n: float(np.mean([w[f"{c}|{cold} cold of 6"][n] for w in worlds.values()])) for n in ("alarm", "own notes alone", "learned habit", "average kiosk")} for cold in (0, 1, 2)] for c in ("parks 0", "cold 3")}
dial = json.load(open(os.path.join(CODE, "runs/dial.json")))
out["dial"] = {"dials": dial["dials"], "miss": {k: [r(v) for v in np.mean(rows, 0)] for k, rows in dial["miss"].items()}}
far = json.load(open(os.path.join(CODE, "runs/far_drill.json")))
def far_gap(key, label=""):
    name, cell = key.split("|")[1:3]; v = np.array(far["worlds"][key + label]); m, h = R.interval(v - R.values(worlds, f"{cell}|5|parks|{name}")); return [r(v.mean()), r(m), r(h)]
out["farDrills"] = {"picks": far["chosen"], "wider": far["wider"], "miss": {k: far_gap(k) for k in far["worlds"] if not k.endswith("|wider")}, "missWider": {k[:-6]: far_gap(k[:-6], "|wider") for k in far["worlds"] if k.endswith("|wider")}, "weight": {k: [r(v) for v in q] for k, q in far["weight"].items()}}
out["settings"] = json.load(open(os.path.join(CODE, "runs/settings.json")))

# What the drawings and labs need of world 101: the learned habit, one kiosk, 400 kiosks
m, S, s2 = K.learn_habit(*K.past_notes(101), 0.2)
out["habit"] = {"m": [r(v, 6) for v in m], "S": [[r(v, 6) for v in row] for row in S], "s2": r(s2, 6)}
kiosks, xs, chance = K.new_kiosks(101)
kept = np.load(os.path.join(CODE, "runs/kiosks_of_world_101.npz"))
hill = kept["cold 3|5|parks|learned habit"]; i = int(np.argsort(hill)[len(hill) // 2])
out["kiosk"] = {"index": i, "base": r(kiosks.base[i, 0]), "height": r(kiosks.height[i, 0]), "middle": r(kiosks.middle[i, 0]), "x": [r(v) for v in xs[i, :10]], "chance": [r(v) for v in chance[i, :10]]}
out["many"] = [[r(kiosks.base[j, 0], 2), r(kiosks.height[j, 0], 2), r(kiosks.middle[j, 0], 3), *[r(v, 2) for v in chance[j, :6]]] for j in range(400)]
out["scatter"] = [[r(a, 2), r(b, 2)] for a, b in zip(kept["parks 0|5|parks|average kiosk"], kept["parks 0|5|parks|own notes alone"])]
text = "/* Written by make_results.py from the saved runs of public/learn-code/meta-eval. */\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n"
open(os.path.join(OUT, "meta-eval-results.js"), "w", encoding="utf-8", newline="\n").write(text)
print(len(text), "bytes; kiosk", i)
