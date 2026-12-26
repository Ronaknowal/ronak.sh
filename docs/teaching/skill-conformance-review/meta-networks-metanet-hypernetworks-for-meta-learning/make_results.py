"""python -B make_results.py : saved runs -> results.json (for readers) and src/learn/data/hypernets-results.js (for the drawings)."""
import json, os
from statistics import mean, stdev
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/hypernets/")
read = lambda n: [json.loads(line) for line in open(CODE + f"runs/{n}.jsonl")]
T = {3: 4.3027, 5: 2.7764, 10: 2.2622}
interval = lambda v: [round(x, 6) for x in (mean(v), mean(v) - T[len(v)] * stdev(v) / len(v) ** .5, mean(v) + T[len(v)] * stdev(v) / len(v) ** .5)]
about = lambda r, key="error": dict(settings={k: r[k] for k in ("size", "width", "weights", "step", "steps", "decay", "reader", "start", "hidden", "degree") if k in r}, mean_and_interval=interval(r[key]), runs=r[key])
gap = lambda a, b: interval([p - q for p, q in zip(a, b)])
final, long, few = read("final"), read("long"), read("few")
out = {"what": "squared error on new papers / squared error of the best rule that ignores the paper; mean, 95% t interval, every shop"}
for world in ("bleed", "odd"):
    arms = {r["arm"]: r for r in final if r["world"] == world}
    out[world] = {a: about(r) for a, r in arms.items()}
    out[world + ", differences between two ways in the same shops"] = {f"{a} - {b}": gap(arms[a]["error"], arms[b]["error"]) for a in arms for b in arms if a < b}
    l = {r["arm"]: r for r in long if r["world"] == world}
    out[world + ", 4,500 steps"] = {a: about(r) for a, r in l.items()}
    if len(l) < 2:
        continue
    a, b = l
    out[world + ", 4,500 steps, difference"] = {f"{a} - {b}": gap(l[a]["error"], l[b]["error"])}
for past in (10, 30):
    rows = {r["arm"]: r for r in few if r["past"] == past}
    out[f"{past} past papers"] = {a: about(r, "stopped") for a, r in rows.items()}
    out[f"{past} past papers, differences"] = {f"{a} - {b}": gap(rows[a]["stopped"], rows[b]["stopped"]) for a in rows for b in rows if a < b}
out["set aside: all tables on bleed papers with a writer of 5"] = [about(r) for r in read("final_not_used") if r["arm"] == "tables"]
out["small products net"] = [about(r) for r in read("small")]
out["starts"] = [dict(start=r["start"], step=r["step"], steps=r["steps"], runs=r["error"], mean=round(mean(r["error"]), 6)) for r in read("starts")] if os.path.exists(CODE + "runs/starts.jsonl") else "not run"
strip = {r["arm"]: r for r in read("strip_final")} | {r["name"]: r for r in read("strip_rivals")}
out["strip"] = {a: about(r) | {"chosen": {k: r[k] for k in ("step", "steps", "degree", "pull") if k in r}} for a, r in strip.items()}
out["strip, differences"] = {f"{a} - {b}": gap(strip[a]["error"], strip[b]["error"]) for a in strip for b in strip if a < b}
out["law known"] = json.load(open(CODE + "runs/rivals.json"))
json.dump(out, open(CODE + "results.json", "w", newline="\n"), indent=1)
page = {"final": {w: {a: {"mean": round(mean(v["runs"]), 5), "runs": [round(e, 5) for e in v["runs"]]} for a, v in out[w].items()} for w in ("bleed", "odd")}}
open(os.path.join(ROOT, "src/learn/data/hypernets-results.js"), "w", encoding="utf8", newline="\n").write(
    "/* Made from the saved runs in public/learn-code/hypernets/runs. */\nexport default " + json.dumps(page, separators=(",", ":")) + ";\n")
for k, v in out.items():
    if "ifference" in k: print(k, json.dumps(v))
    elif isinstance(v, dict): print(k, {a: r["mean_and_interval"] for a, r in v.items()})
    elif k != "law known": print(k, v)
