"""Turns the saved results into the data module of the page.
usage: python -B make_data.py   (from the repository root; optional argument: another results file)"""
import json, sys, numpy as np
P = "public/learn-code/reptile/"
r = json.load(open(sys.argv[1] if len(sys.argv) > 1 else P + "results.json"))
T = r["table"]
runs = {K: {a: np.round(T[f"{a},{K},10"]["mean"], 4).tolist() for a in ("joint", "other", "reptile2", "reptile5", "reptile10", "first", "maml")} for K in (5, 10)}
levels = {K: {"smooth": round(T[f"smooth,{K}"]["mean"][0], 4), "curves": round(float(np.mean(T[f"curves1000,{K}"]["mean"])), 4)} for K in (5, 10)}
e = r["example"]
example = {"A": round(e["A"], 4), "b": round(e["b"], 4), "x": np.round(e["x"], 4).tolist(), "y": np.round(e["y"], 4).tolist()}
for a in ("joint", "reptile2"):
    example[a] = {"alpha": e[a]["alpha"], "curves": {s: np.round(v, 3).tolist() for s, v in e[a]["curves"].items()}}
js = lambda o: json.dumps(o, separators=(",", ":"))
open("src/learn/data/reptile-results.js", "w", encoding="utf-8", newline="\n").write(
    "/* Written by make_data.py from the saved results of public/learn-code/reptile. */\n"
    f"/* Error after 10 steps on new curves, one number for each training run, by number of points. */\nexport const RUNS = {js(runs)};\n"
    f"/* Error of the rivals that take no steps. */\nexport const LEVELS = {js(levels)};\n"
    f"/* One new curve and what two starts draw before the first step, after 1 and after 10. */\nexport const EXAMPLE = {js(example)};\n")
