"""python -B make_results.py : writes src/learn/data/self-play-results.js from the printed outputs and the saved runs."""
import glob, json, os, re, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = os.path.join(ROOT, "public/learn-code/self-play"); sys.path.insert(0, P); os.chdir(P); sys.dont_write_bytecode = True
import psro
from posts import name, plans, table
out = lambda f: open(f + ".stdout.txt", encoding="utf8").read().rstrip()
f = lambda v, n=3: f"{v:.{n}f}".replace("-", "−")
runs = json.load(open("runs.json"))
arms = ["fresh-present", "fresh-half", "fresh-all", "carried-present", "carried-half", "carried-all"]
names = {"fresh": "fresh start", "carried": "weights carried on", "present": "present self", "half": "later half", "all": "all old selves"}
label = {a: ", ".join(names[x] for x in a.split("-")) for a in arms}
summary = {r["arm"]: r for r in json.load(open("summary.json"))}
exact = re.findall(r"^  (present|half|all) +gap of the average (\S+) \((\S+), (\S+)\);  of the last plan (\d)", out("fictitious_play"), re.M)
word = {"present": "the present self", "half": "the later half", "all": "every old self"}
P21 = plans(); pop, steps = psro.grow(table(P21), 0)
trace = [{"gap": round(g, 4) + 0.0} for _, g, _ in steps]
stay = lambda s: s.replace("-", "\u2011")   # plan names do not break at their hyphens
mixes = [", ".join(f"{stay(name(P21[i]))}: {m[i]:.2f}" for i in np.flatnonzero(m > 1e-9)) for m, _, _ in steps]
bowl = json.load(open("pbt.json"))["A"]
q = lambda v: np.percentile(v, [25, 50, 75])
show = lambda v: f"{v:.4f}"
paid = {"found schedule, one fresh run": "200", "winner of random search, run again": "200"}
rows = [[re.sub(r"\(([\d.]+)\)", r"of \1", k), paid.get(k, "1,600"), show(q(v)[1]), f"{show(q(v)[0])} to {show(q(v)[2])}"] for k, v in bowl.items()]
js = lambda k, v: f"export const {k} = {json.dumps(v, ensure_ascii=False)};\n"
text = "/* Written by make_results.py from the runs and printed outputs in public/learn-code/self-play. */\n"
text += js("armOrder", arms) + js("armNames", label)
text += js("finalGaps", {a: [round(x, 4) for x in runs["final"][a]["average"]] for a in arms})
text += js("exactMedians", {k: float(m) for k, m, *_ in exact})
text += js("learnRows", [[label[a], f"{summary[a]['step']:g}", f"{f(summary[a]['iqm'])} ({f(summary[a]['lo'])} to {f(summary[a]['hi'])})", summary[a]["share"], f(summary[a]["last"])] for a in arms])
text += js("leagueCurves", json.load(open("league.json"))) + js("psroTrace", trace)
text += js("psroRows", [[str(k + 1), stay(name(P21[pop[k]])), mixes[k], f(trace[k]["gap"])] for k in range(len(pop))])
text += js("bowlRows", rows)
outs = {k: out(v) for k, v in dict(fictitious="fictitious_play", ratings="ratings", psro="psro", league="league", summary="summary", pbt="pbt", six="six_scouts").items()}
rule = {(k, r): m for k, r, m in re.findall(r"^  (present|half|all) +ties to the (first|last) +plan +(\S+) \(", out("fictitious_play"), re.M)}
outs["exactRows"] = [[word[k], f"{m} ({a} to {b})", rule[k, "first"], rule[k, "last"], last] for k, m, a, b, last in exact]
text += js("outputs", outs)
open(os.path.join(ROOT, "src/learn/data/self-play-results.js"), "w", encoding="utf8", newline="\n").write(text)
print(len(text), "characters"); [print(r) for r in rows]
