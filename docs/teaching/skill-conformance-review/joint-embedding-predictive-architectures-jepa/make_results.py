"""python -B make_results.py : writes src/learn/data/jepa-results.js from public/learn-code/jepa/runs/results.json."""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../.."); CODE = os.path.join(ROOT, "public/learn-code/jepa")
sys.path.insert(0, CODE); sys.dont_write_bytecode = True
from report import pick
data, chosen = json.load(open(CODE + "/runs/results.json")), json.load(open(CODE + "/chosen.json"))["rates"]
r3 = lambda v: [None if x is None else round(float(x), 5) for x in v]
def arm(target, how="blocks", world="quilts", without=None, rate=None, last=None):
    rows = pick(data, search=False, target=target, how=how, world=world, without=without, rate=rate or chosen[f"{target}-{how}"])
    assert [r["seed"] for r in rows] == list(range(2001, 2011)), (target, how, world, without)
    cut = slice(None) if last is None else slice(rows[0]["steps"].index(last) + 1)
    return rows[0]["steps"][cut], dict(two=[r3(r["two"][cut]) for r in rows], ten=[r3(r["ten"][cut]) for r in rows], holds=[r3([h[0] for h in r["target_holds"][cut]]) for r in rows],
                                       loss=[r3(r["loss"][cut]) for r in rows], spread=[r3(r["spread_target"][cut]) for r in rows])
def group(arms, **shared):
    out = {}
    for key, a in arms.items(): steps, out[key] = arm(**a, **shared)
    return steps, out
S, Q = group({f"{t}|{h}": dict(target=t, how=h) for t, h in (("brightness", "blocks"), ("slow-copy", "blocks"), ("never-updated", "blocks"), ("brightness", "scattered"), ("slow-copy", "scattered"))})
_, C = group({f"{t}|blocks": dict(target=t, world="cloth") for t in ("brightness", "slow-copy")})
W, V = group({t: dict(target=t, rate=1e-3) for t in ("waves", "waves-placed")})
G, U = group({k: dict(target="slow-copy", without=w) for k, w in (("slow-copy", None), ("one-sided", "one-sided"), ("no-copy", "slow-copy"), ("told-where", "told-where"))}, last=1500)
rival = lambda world, name: [[round(q["2"], 5), round(q["10"], 5)] for q in sorted(data["rivals"], key=lambda q: q["seed"]) if q["world"] == world and q["rival"] == name]
R = {w: dict(pixels=rival(w, "pixels"), piece=rival(w, "frequency rule, by piece"), whole=rival(w, "frequency rule, whole picture"), blurred=rival(w, "frequency rule, blurred"),
             untrained=[[a[0], b[0]] for a, b in zip(g["brightness|blocks"]["two"], g["brightness|blocks"]["ten"])]) for w, g in (("quilts", Q), ("cloth", C))}
out = dict(quilts=dict(steps=S, arms=Q), cloth=dict(steps=S, arms=C), waves=dict(steps=W, **V), guards=dict(steps=G, arms=U), rivals=R)
text = "// Written by make_results.py from public/learn-code/jepa/runs/results.json.\n// two, ten: cloth named rightly with 2 or 10 labels; holds: share of cloth in the target. One row for each of ten seeds.\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n"
target = os.path.join(ROOT, "src/learn/data/jepa-results.js")
if "--check" in sys.argv: assert open(target, encoding="utf8").read() == text; print("jepa-results.js equals the saved runs")
else: open(target, "w", encoding="utf8", newline="\n").write(text); print(len(text), "bytes")
