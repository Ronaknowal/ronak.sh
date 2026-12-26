"""python -B check_claims.py : numbers on the page against the saved runs and programs; the page's model against laundry.py and slate.py."""
import contextlib, glob, io, json, os, re, subprocess, sys
from statistics import mean
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/mann")
sys.path.insert(0, CODE); os.chdir(CODE)
from laundry import first_sight_ceiling, usage_by_hand
page = open(os.path.join(ROOT, "src/learn/data/topics/mann.jsx"), encoding="utf8").read()
res = json.load(open("results.json")); M, G = res["means"], res["differences, mean and 95% t interval over four worlds"]
bad = done = 0
def has(*parts):
    global bad, done
    for text in parts:
        done += 1
        if text not in page: bad += 1; print("NOT ON THE PAGE:", text)
def true(claim, value):
    global bad, done
    done += 1
    if not value: bad += 1; print("FALSE:", claim)
f = lambda v, n=3: f"{v + 1e-9:.{n}f}"                    # halves go up
row = lambda *cells: ", ".join(f"'{c}'" for c in cells)
pick = lambda k, e, cols=(0, 1, 2, 4, 8), n=3: [f(M[k][e][c], n) for c in cols]
# sections 2, 3
has(row(*pick("nearest", "new", n=2)), row(*pick("nearest", "new")), row(*pick("cut", "new")), row(*pick("evidence", "new")), f"right about {100*M['nearest']['new'][1]:.0f} times in 100")
c = first_sight_ceiling(); first = 5 * (1 - .8 ** 25)
has(f"<strong>{c:.3f}</strong>", f"= {(1/5+1/4+1/3+1/2+1)/5:.3f}.", row("perfect eyes", f(c), 1, 1, 1, f((first * c + 25 - first) / 25)))
# section 4
has(f"right at {100*M['slate-fixed']['past_fixed'][0]:.0f}% of the <em>first</em>", f"at first sight, {M['slate']['past_dealt'][0]:.2f}. ".replace("at first sight, ", "at first sight, ").rstrip(), f"right for {100*M['slate']['new'][1]:.0f}% of them and for {100*M['slate']['past_dealt'][1]:.0f}% of the old ones")
early = res["second sight during training, every 200 steps"]["slate"]; has(f"already at {mean(w[3] for w in early):.2f} for new customers")
true("fixed: old first sight above ceiling in all worlds", all(w[0] > c for w in res["scores"]["slate-fixed"]["past_fixed"]))
true("fixed: new within .05 of .2 at 2nd sight", all(abs(w[1] - .2) < .05 for w in res["scores"]["slate-fixed"]["new"]))
true("days", 2400 * 32 == 76800 and 800 * 32 == 25600 and 5000 * 32 == 160000 and [res["settings"][k]["steps"] for k in ("slate", "slate-fixed", "list", "lstm")] == [2400, 800, 800, 5000])
# section 5
sim = {}                                                    # customers, lines, kind -> A to E as in slate.py
for line in open("slate.stdout.txt"):
    m = re.match(r"\s*(\d+)\s+(\d+) (\w+)\s+([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) ", line)
    if m: sim[int(m[1]), int(m[2]), m[3]] = [float(v) for v in m.groups()[3:]]
kinds = (("even", "evenly"), ("favourites", "with favourites"), ("visits", "in visits")); shown = [sim[n, l, k] for n, l in ((5, 5), (10, 6)) for k, _ in kinds]
for n, l in ((5, 5), (10, 6)):
    for kind, name in kinds: has(row(f"{n} on {l}, {name}", *(f(v) for v in sim[n, l, kind])))
has(f"it holds {sim[5, 5, 'even'][2]:.2f}, against {sim[5, 5, 'even'][1]:.2f} with new lines", f"between {min(v[2]-v[1] for v in shown):.2f} and {max(v[2]-v[1] for v in shown):.2f}")
true("new lines: least recent worse everywhere", all(v[1] < v[0] for v in sim.values()) and len(sim) == 18)
true("published better than new line everywhere", all(v[2] > v[1] for v in sim.values()))
true("published behind the repair in order for even and visits, ahead for 10 on 6 favourites only", all((v[2] > v[3]) == (k == "favourites" and n == 10) for (n, l, k), v in sim.items() if (n, l) in ((5, 5), (10, 6))))
true("repair: nobody lost on five lines; published: nobody on six", all(sim[5, 5, k][3:] == [1, 1] and sim[5, 6, k][2] == 1 for k, _ in kinds))
fades = {l.split()[0]: [float(x) for x in re.findall(r"0\.\d{3}", l)] for l in open("slate.stdout.txt") if " strict " in l}
has(f"with favourites, {fades['favourites'][2]:.3f} against {fades['favourites'][0]:.3f} if only", f"in visits, {fades['visits'][2]:.3f} against {fades['visits'][0]:.3f}")
t = subprocess.run([sys.executable, "-B", "test_laundry.py"], capture_output=True, text=True)
true("tests, with the writing rule taken from networks.py", t.returncode == 0 and "their writing rule is the published rule" in t.stdout)
# section 6
for k, name, d in (("evidence", "evidence list, by hand", "none"), ("list", "attention over a ready list", "25,600"), ("slate", "our memory network", "76,800"), ("lstm", "LSTM without a slate", "160,000")):
    has(row(name, d, f"{res['settings'][k]['weights']:,}" if k in res["settings"] else "none", *pick(k, "new", (0, 1, 4, 8))))
has(row(*pick("slate", "untrained", (0, 1, 4, 8))))
def gap(k): v = G[k]; return f(v[0], 2), f(v[1], 2).replace("-", "−"), f(v[2], 2)
a, lo, hi = gap("evidence minus slate, all pieces"); has(f"it leads by {a} (95% interval over the four worlds: {lo} to {hi})")
a, lo, hi = gap("evidence minus slate, 2nd sight"); has(f"at second sight by {a} ({lo} to {hi})")
a, lo, hi = gap("slate minus lstm, 2nd sight"); has(f"(difference {a.replace('-', '')}, interval {lo} to {hi})")
a, lo, hi = gap("slate minus lstm, all pieces"); v = G["slate minus lstm, all pieces"]; has(f"({a}, interval {v[1]:.3f} to {hi})")
late = [w[24] - w[19] for w in res["second sight during training, every 200 steps"]["lstm"]]; true("LSTM gains about .02 in its last 1,000 steps", 32000 == 1000 * 32 and all(.015 < x < .03 for x in late))
late = [w[11] - w[8] for w in early]; true("memory network: flat in two worlds, rising in two", sum(x < .001 for x in late) == 2 and sum(x > .01 for x in late) == 2)
true("list ahead in every world", all(x[8] > y[8] for x, y in zip(res["scores"]["evidence"]["new"], res["scores"]["slate"]["new"])))
has(f"right for {100*M['evidence']['new'][8]:.0f} of 100 pieces, the trained network for {100*M['slate']['new'][8]:.0f}", f"right for {100*M['evidence']['new'][8]:.0f}% of the pieces, the trained network for {100*M['slate']['new'][8]:.0f}%")
i = res["inside the memory network"]; has(f"({i['reading_on_own']:.2f}) falls", f"in {100*i['best_line_own']:.0f}% of the cases")
true("gate shut", all(max(w["old_line_if_known"], w["old_line_if_new"]) < .02 for w in res["inside, each world"]) and i["old_line_if_known"] < .01 and i["old_line_if_new"] < .01)
# section 7
has(f"gets {M['per_basket']['new'][8]:.3f} of all pieces right", f"gets {M['evidence']['new'][8]:.3f}")
for k, name in (("evidence", "evidence list"), ("per_basket", "one line for each basket"), ("nearest", "most similar line, never “new”"), ("fading", "evidence, new lines count more"), ("slate", "memory network"), ("lstm", "LSTM")):
    wiped = (M[k]["others_wiped"][8] + M[k]["returning_wiped"][8]) / 2; has(row(name, f(wiped, 2), f(M[k]["others_not_wiped"][8], 2), f(M[k]["returning_not_wiped"][8], 2)))
true("keep .6 or .7", {d["keep"] for d in res["dials"].values()} == {.6, .7})
has(f"this costs {M['evidence']['new'][8]-M['fading']['new'][8]:.2f}")
true("printed output", open("laundry.stdout.txt", encoding="utf8").read().rstrip() in page)
true("late_call shown = file", open("late_call.py", encoding="utf8").read().rstrip() in page)
# the page's model
m = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, check=True).stdout)
true("ceiling in the model", abs(m["ceiling"] - c) < 1e-9)
worst, column = 0, {("order", "new"): 0, ("recent", "new"): 1, ("usage", "published"): 2, ("order", "old"): 3, ("recent", "old"): 4}
for kind, n, rule, known, curve in m["slate"]:
    for lines in (3, 5, 6, 8, 9):
        if (n, lines, kind) in sim: worst = max(worst, abs(curve[lines - 2] - sim[n, lines, kind][column[rule, known]]))
true(f"lab curves against slate.py, worst {worst:.3f}", 0 < worst < .035); print("lab curves against 1,000 days, largest difference", round(worst, 3))
def python_scores(like, basket, t, rule, dials):
    like, basket = np.array(like), np.array(basket); out = []
    for b in range(5):
        l = like[t][:t][basket[:t] == b]
        out.append(None if not len(l) else l.max() - (dials["cut"] if rule == "cut" else 0) if rule != "evidence" else np.polyval(dials["curve"][::-1], l).sum() / len(l) ** dials["power"])
    return out
far = 0
for like, basket, rule, scores, _ in m["days"]:
    like = np.array([list(r)[:25] + [0] * (25 - len(r)) for r in like])
    for t in range(25):
        for a, b in zip(scores[t], python_scores(like, basket, t, rule, m["dials"])): far = max(far, 9 if (a is None) != (b is None) else 0 if a is None else abs(a - b))
true(f"day lab scores, worst {far}", far < 1e-6)
true("no mark left open", "@@" not in page)
print(done, "claims,", bad, "wrong"); sys.exit(bool(bad))
