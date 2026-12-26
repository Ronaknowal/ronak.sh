"""python -B make_results.py : writes src/learn/data/learned-loss-results.js from results.json, runs/ and the exam lists."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/learned-loss"); sys.path.insert(0, CODE); os.chdir(CODE)
sys.dont_write_bytecode = True
import numpy as np, penalties as P
from commuters import *
R = json.load(open("results.json")); pen = json.load(open("runs/penalties.json"))
def five(x): return {k: five(v) for k, v in x.items()} if isinstance(x, dict) else [five(v) for v in x] if isinstance(x, list) else float("%.5g" % x) if isinstance(x, float) else x
def table(): r = np.random.default_rng(301); who = commuters(r, 3000); return who, trips(r, who, 5)
who, z = table(); n = 600
_, X, y = P.make(np.random.default_rng(308), 4000, 8); w, _, _ = P.make(np.random.default_rng(308), 4000, 8)
lab = dict(who=[[round(float(v[i]), 2) for v in who] for i in range(n)], trips=np.round(z[:n], 1).tolist())
rows = {m: pen["runs"]["12 trips, %d past, set 201" % m] for m in (10, 30)}
strengths = dict(true=np.round(w[:5], 2).tolist(), X=X[:5].astype(int).tolist(), y=np.round(y[:5], 2).tolist(), rules=five({m: {k: v for k, v in q.items() if k != "one strength, towards 0"} for m, q in rows.items()}))
out = five(dict(mean=R["mean"], sets={n: {"5 trips": R["sets"][n]["5 trips"]} for n in ("300", "30")}, against=R["against"], fixed=R["fixed"], commuters=R["commuters"], dials=R["dials"], stairs=R["stairs"], penalties=R["penalties"], elsewhere=R["elsewhere"], practice=R["practice"],
           formulas={s: {k: v[k] for k in ("formula", "score", "tried", "cap", "extra", "curve")} for s, v in R["formulas"].items()}))
out |= dict(lab=lab, strengths=strengths)
open(os.path.join(ROOT, "src/learn/data/learned-loss-results.js"), "w", encoding="utf8", newline="\n").write("/* Made by make_results.py from public/learn-code/learned-loss/results.json. Do not edit. */\nexport default " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n")
