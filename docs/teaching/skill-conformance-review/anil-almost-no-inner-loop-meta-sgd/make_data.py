"""Turns the saved results into the data module of the page.   python -B make_data.py"""
import json, os, sys
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../..")); P = "public/learn-code/anil/"; sys.path.insert(0, P); sys.dont_write_bytecode = True
from pools import GRID, day
S, V = json.load(open(P + "settings.json")), json.load(open(P + "rivals.json")); runs, levels, moves, ex = {}, {}, {}, {}
for g in ("same", "own"):
    f = json.load(open(P + f"final_{g}.json")); best = lambda a: f[f"{a}@{S[g][a]['first']:g}"]; r3 = lambda v: np.round(v, 4).tolist()
    runs[g] = {k: {**{a: r3(best(a)[k]["runs"]) for a in ("maml", "anil", "head", "block", "blockpos", "sgd")}, **({"ridge": r3(f["ridge"]["one"]["runs"])} if k == "one" else {})} for k in ("one", "ten")}
    levels[g] = {"curves": round(float(np.mean(V[g]["curves 100000"]["runs"])), 4)}
    moves[g] = {a: {**{k: round(float(np.mean(best(a)[k]["runs"])), 4) for k in ("start", "full", "only body", "only head", "swapped body")}, "similarity": round(float(np.mean(best(a)["similarity"]["own"])), 4)} for a in ("maml", "block")}
    e = f["examples"]; ex[g] = {"pools": [{"x": p["x"], "y": np.round(p["y"], 2).tolist(), "day": np.round(day(g, [np.array(v) for v in p["numbers"]], GRID), 2).tolist()} for p in e["pools"]], "arms": {a: {"curves": e["arms"][a]["curves"]} for a in ("maml", "block")}}
js = lambda o: json.dumps(o, separators=(",", ":"))
open("src/learn/data/anil-results.js", "w", encoding="utf-8", newline="\n").write("/* Written by make_data.py from the saved results of public/learn-code/anil. */\n"
    f"/* Error on 600 new pools after one and ten steps, one number for each training run. */\nexport const RUNS = {js(runs)};\n/* Learned curves by least squares. */\nexport const LEVELS = {js(levels)};\n"
    f"/* One step taken apart, mean of ten runs. */\nexport const MOVES = {js(moves)};\n/* Four new pools and what a trained network draws when only part of its step is kept. */\nexport const EXAMPLES = {js(ex)};\n")
