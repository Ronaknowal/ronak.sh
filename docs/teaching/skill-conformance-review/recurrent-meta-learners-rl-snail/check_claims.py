"""python -B check_claims.py : numbers in the page's text against results.json and the exact programs."""
import json
import re
import sys
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[4]
sys.stdout.reconfigure(encoding="utf-8")
CODE = ROOT / "public/learn-code/recurrent-meta"
sys.path.insert(0, str(CODE))
from cats import FISH_CATS, MEALS, WIDTHS, always_dry, best_with_one_meal, fish, greedy, one_line, plain, plan, thompson, ucb, value
page = (ROOT / "src/learn/data/topics/recurrent-meta.jsx").read_text(encoding="utf8")
res = json.loads((CODE / "results.json").read_text(encoding="utf8"))
bad = done = 0


def has(*parts):
    global bad, done
    for text in parts:
        done += 1
        if text not in page:
            bad += 1
            print("NOT ON THE PAGE:", text)


def true(claim, ok):
    global bad, done
    done += 1
    if not ok:
        bad += 1
        print("FALSE:", claim)


f = lambda v, n=3: f"{v:.{n}f}"
span = lambda v, n=3, k=1: f"{k * min(v):.{n}f} to {k * max(v):.{n}f}"
fam = {"fish": fish, "plain": plain}
own = {n: value(x, plan(x)) for n, x in fam.items()}
width = {n: max(WIDTHS, key=lambda w: value(x, ucb(w))) for n, x in fam.items()}
u = {n: value(x, ucb(width[n])) for n, x in fam.items()}
row = lambda a, b: f"'{f(a)}', '{f(b)}'"
has(f"<strong>best plan for its own family</strong>, {row(own['fish'], own['plain'])}", f"often as refused', {row(value(fish, one_line), value(plain, one_line))}",
    f"best of {len(WIDTHS)} widths', {row(u['fish'], u['plain'])}", f"better share so far', {row(value(fish, greedy), value(plain, greedy))}",
    f"Thompson sampling', {row(value(fish, thompson), value(plain, thompson))}", f"always dry food', {row(12, 10)}")
side = (np.arange(200) + .5) / 200
true("one meal of memory", f(best_with_one_meal(*FISH_CATS)) == "13.111" and f(best_with_one_meal(np.array([(a, b) for a in side for b in side]), np.full(40000, 1 / 40000))) == "11.704")
true("note equals plan in 8 decimals", abs(value(fish, one_line) - own["fish"]) < 1e-8)
true("discounts", [f(value(fish, plan(fish, discount=g)), 2) for g in (.7, .72)] == ["12.00", "13.81"])
n = res["nets"]
a, b = np.array(n["plain"]["plain"]["own"]), np.array(res["noAction"])
from scipy import stats
d = a - b
half = stats.t.ppf(.975, 4) * d.std(ddof=1) / 5 ** .5
has(f"got {span(a, 2)} meals of 20; five that did not got {span(b, 2)} (difference of the means {f(d.mean(), 2)})", f"the 95% interval is {f(d.mean() - half, 2)} to {f(d.mean() + half, 2)}")
true("by meal", all(v == 12 for v in res["byMeal"]))
k, e = np.array(res["hiding"]["kept"]), np.array(res["hiding"]["emptied"])
has(f"needed {span(k[:, 0], 2)} looks on the first day", f"every morning needed {span(e.ravel(), 2)} looks")
true("one look afterwards", (k[:, 1:] == 1).all())
has(f"Our networks got {span(a)}.")
true("three below greedy", (a < value(plain, greedy)).sum() == 3 and a.max() < u["plain"])
m = {r["cats"]: r for r in res["measured"]}
has(f"the plan gets {f(m[30]['mean'])} on average (500 repeats with other cats; their standard deviation, a measure of how far they scatter, is {f(m[30]['spread'])})", f"in {m[30]['under']} of the 500 samples it fell below UCB, once down to {f(m[30]['worst'], 1)}", f"came {m[10]['under']} times in 500")
true("100 cats never", m[100]["under"] == 0)
F = n["fish"]["fish"]
true("success line A", abs(np.mean(F["own"]) - own["fish"]) < .05)
print("A", F["own"], "| emptied", F["emptied"], "| untrained", F["untrained"], "\n  same as note", F["fishRule"], "\n  plain emptied", n["plain"]["plain"]["emptied"])
print("abroad", n["fish"]["plain"], n["plain"]["fish"])
print("histories", json.dumps(res["histories"]))
print("house", json.dumps(res["house"]))
# note and plan apart
own_plan, apart, equal, sets = plan(fish), 0, 0, 0
for t in range(MEALS):
    q = np.array([(i, j, k, t - i - j - k) for i in range(t + 1) for j in range(t + 1 - i) for k in range(t + 1 - i - j)]).T
    other = np.asarray(own_plan(*q, t)) != np.asarray(one_line(*q, t))
    apart, equal, sets = apart + other.sum(), equal + ((q[2] == q[3]) & (t >= MEALS - 3)).sum(), sets + q.shape[1]
    true("apart only at equal counts, three meals left", not (other & ((q[2] != q[3]) | (t < MEALS - 3))).any())
has(f"at {apart} of the {sets:,} sets of counts")
true("300 sets", apart == equal == 300)
# 100 meals: the rules are exact values from long_stay.py
long = {l[:26].strip(): [float(v) for v in l[26:].split()] for l in (CODE / "long_stay.stdout.txt").read_text(encoding="utf8").splitlines()[1:]}
net = {k: n[k][k]["long"] for k in fam}
has(f"at {span(net['fish'])} of the meals", f"got {span(net['plain'])}; the best plan {f(long['best plan'][1])}, UCB {f(max(v[1] for k, v in long.items() if 'UCB' in k))}, greedy {f(long['greedy'][1])}",
    f"The mean of the five networks is {f(np.mean(net['plain']))}: {f(long['best plan'][1] - np.mean(net['plain']))} below the best plan at every meal, where it was {f((own['plain'] - a.mean()) / MEALS)} in stays of 20",
    f"from {f((own['plain'] - value(plain, greedy)) / MEALS)} to {f(long['best plan'][1] - long['greedy'][1])}")
true("three of five below greedy at 100", sum(v < long["greedy"][1] for v in net["plain"]) == 3)
if "long" in sys.argv:
    for k, x in fam.items():
        true("100 meals " + k, [f(value(x, rule, 100) / 100, 4) for rule in (plan(x, 100), greedy, one_line)] == [f(long[r][k == "plain"], 4) for r in ("best plan", "greedy", "the one-line rule")])
# pilots: the settings table and section 7
runs = json.loads((CODE / "pilot-runs.json").read_text(encoding="utf8"))
last = lambda r: list(r["scores"].values())[-1]
def worked(family, program, test):
    v = [x for r in runs if r["task"] == "one cat" and r["arm"] == family and r["program"] == program and test(r["settings"]) for x in last(r)]
    return f"{sum(x > (13 if family == 'fish' else 12) for x in v)} of {len(v)}"
rows = [("first", lambda s: s["trace"] == .3, "0 of 8", "0 of 8"), ("first", lambda s: s["trace"] == .95, "0 of 5", "0 of 5"), ("first", lambda s: s["trace"] == .9, "2 of 2", "2 of 2"),
        ("final", lambda s: s["trace"] == .5, "3 of 3", "0 of 3"), ("final", lambda s: s["trace"] >= .9 and s["push"] in (.2, .4, .02), "6 of 6", "3 of 3"), ("final", lambda s: s["push"] in (.15, .05), "5 of 5", "5 of 5")]
for program, test, x, y in rows:
    true(f"settings {program} {x} {y}", (worked("fish", program, test), worked("plain", program, test)) == (x, y))
def house(arm, **want):
    return [r for r in runs if r["task"] == "boarding house" and r["arm"] == arm and r["settings"]["cats"] == 4 and all(r["settings"][k] == v for k, v in want.items())]
two = lambda v: "{:.2f}, {:.2f} and {:.2f}".format(*v)
has(f"the GRU climbed to {two(last(house('gru', steps=2400, rate=.005)[0]))} in 2,400 steps, and attention alone to {two(last(house('attention', push=.2)[0]))} in 600")
v = last(house("attention, last cat named", push=.2)[0])
has(f"all three were there after 600, with {f(min(v), 2)} to {f(max(v), 2)}")
weak = house("conv+attention", push=.03)
true("one of three left behind at each of three step sizes", len(weak) == 3 and all(sum(x < .7 for x in last(r)) == 1 and len(last(r)) == 3 for r in weak))
has(f"was left behind, at {f(min(min(last(r)) for r in weak), 2)} to {f(max(min(last(r)) for r in weak), 2)}, at each of three step sizes")
true("simple rivals at the end", all(t in page[page.index('8. What to use'):] for t in ("the tuned UCB beats all five networks, and plain greedy beats three", "plain cats: tuned UCB beats it", "30 measured cats are on average level", "it loses to the tuned UCB")))
print(done, "claims,", bad, "wrong")
