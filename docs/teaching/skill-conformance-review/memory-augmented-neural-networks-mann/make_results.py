"""python -B make_results.py : saved runs -> results.json (for readers) and src/learn/data/mann-results.js (for the page)."""
import glob, json, os
from statistics import mean, stdev
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/mann/")
worlds, T3 = (2000, 2001, 2002, 2003), 3.1824
lists = json.load(open(CODE + "runs/lists.json"))
nets = {}
for path in glob.glob(CODE + "runs/final/*.json"):
    r = json.load(open(path)); nets.setdefault(r["kind"] + ("-fixed" if r["fixed"] else ""), {})[r["world"]] = r
assert all(sorted(v) == list(worlds) for v in nets.values()) and len(nets) == 4, {k: sorted(v) for k, v in nets.items()}
exams = ("new", "others_wiped", "others_not_wiped", "returning_wiped", "returning_not_wiped")
score = {k: {e: [lists[str(w)][k][e] for w in worlds] for e in exams} for k in ("nearest", "cut", "evidence", "fading", "per_basket")}
score |= {k: {e: [v[w][e] for w in worlds] for e in (*exams, "untrained", "past_dealt", "past_fixed")} for k, v in nets.items()}
avg = lambda rows: [round(mean(c), 6) for c in zip(*rows)]
def gap(a, b, e, k):
    d = [x[k] - y[k] for x, y in zip(score[a][e], score[b][e])]
    return [round(v, 4) for v in (mean(d), mean(d) - T3 * stdev(d) / 2, mean(d) + T3 * stdev(d) / 2)]
gaps = {f"{a} minus {b}, {n}": gap(a, b, "new", k) for a, b in (("evidence", "slate"), ("list", "slate"), ("slate", "lstm"), ("evidence", "list"), ("evidence", "cut"), ("evidence", "nearest"), ("evidence", "per_basket"), ("evidence", "lstm")) for n, k in (("1st sight", 0), ("2nd sight", 1), ("5th sight", 4), ("all pieces", 8))}
inside = {k: round(mean(nets["slate"][w]["inside"][k] for w in worlds), 4) for k in nets["slate"][2000]["inside"]}
table = {"what": "share of right baskets at sights 1 to 8, then over all pieces; worlds 2000 to 2003, 600 days each", "scores": score, "means": {k: {e: avg(r) for e, r in v.items()} for k, v in score.items()},
         "differences, mean and 95% t interval over four worlds": gaps, "inside the memory network": inside, "inside, each world": [nets["slate"][w]["inside"] for w in worlds],
         "second sight during training, every 200 steps": {k: [v[w]["second"] for w in worlds] for k, v in nets.items()},
         "settings": {k: {q: v[2000][q] for q in ("rate", "steps", "weights")} for k, v in nets.items()}, "dials": {w: lists[w]["dials"] for w in lists}}
json.dump(table, open(CODE + "results.json", "w", newline="\n"), indent=1)
row = lambda k, e: {"mean": [round(v, 3) for v in avg(score[k][e])], "worlds": [[round(v, 3) for v in r[:5]] for r in score[k][e]]}
day = nets["slate"][2000]["first_day"]
page = {"worlds": "four", "ceiling": 0.4546, "rows": {"evidence": row("evidence", "new"), "list": row("list", "new"), "slate": row("slate", "new"), "lstm": row("lstm", "new"),
        "slatePast": row("slate", "past_dealt"), "fixedPast": row("slate-fixed", "past_fixed"), "fixedNew": row("slate-fixed", "new")}, "look": day}
open(os.path.join(ROOT, "src/learn/data/mann-results.js"), "w", encoding="utf8", newline="\n").write("/* Made by make_results.py from public/learn-code/mann/runs. */\nexport default " + json.dumps(page, separators=(",", ":")) + ";\n")
if __name__ == "__main__":
    for k, v in table["means"].items():
        print(k); [print(f"   {e:20s}", *(f"{x:.3f}" for x in r)) for e, r in v.items()]
    for k, v in gaps.items(): print(f"{k:42s}", *(f"{x:+.3f}" for x in v))
    print(inside); [print(k, r) for k, v in table["second sight during training, every 200 steps"].items() for r in v]
    print(sum(r["seconds"] for v in nets.values() for r in v.values()) / 60, "minutes")
