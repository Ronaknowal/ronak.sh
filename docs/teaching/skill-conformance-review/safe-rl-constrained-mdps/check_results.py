# Section 9; run by check_numbers.py inside its own names.
import json
from results import KEPT, interval, load, spread_difference, exact_interval
t, data = json.load(open("results/tuning.json")), load()
g = lambda w, a: next(d for (x, y), d in data.items() if x == w and y.startswith(a + ":"))
assert (t["charge"]["arm"], t["multiplier"]["arm"], t["damped"]["arm"]) == ("charge:2.5", "multiplier:0.8", "damped:0.1,2")
m, dm = {w: g(w, "multiplier") for w in ("given", "doubled", "wilder")}, {w: g(w, "damped") for w in ("given", "doubled", "wilder")}
c = {w: g(w, "charge") for w in m}
has(f"kept the limit in {m['doubled']['kept']} of 100 runs. By our own rule", "The exact 95% interval for a share (Clopper–Pearson), here {:.1f} to {:.1f}%, does not settle".format(*(100 * x for x in exact_interval(m["doubled"]["kept"], 100))))
has(f"In {(m['doubled']['cost'] > KEPT).sum()} runs there were too many knocks, in {((m['doubled']['cost'] <= KEPT) & (m['doubled']['pallets'] < 10.95)).sum()} more too few pallets")
excess = (m["doubled"]["training"].mean() - .5) * 6000
has(f"made {m['doubled']['training'].mean():.2f} knocks per shift, about {round(excess, -1):.0f} more")
has(f"kept the limit in {m['given']['kept']} of 100. The price", f"anywhere from {m['doubled']['nu'].min():.1f} to {m['doubled']['nu'].max():.1f}, where 4.44")
assert c["doubled"]["kept"] == 0; has("in none of 100 runs")
p, r, k = table(pay=2.)
has(f"makes {value(p, k, best_for_charge(p, r, k, 2.5)):.2f} knocks, and every charge from 1 to 4"); assert all(value(p, k, best_for_charge(p, r, k, x)) > KEPT for x in np.arange(1, 4.01, .1))
for w, text in (("given", "it was {} against {} runs, a difference of {} points (95% interval −{} to {})"), ("wilder", "it was {} against {}, {} points (−{} to {})")):
    lo, hi = 100 * interval(m[w]["kept_each"], c[w]["kept_each"])
    has(text.format(c[w]["kept"], m[w]["kept"], m[w]["kept"] - c[w]["kept"], round(-lo), round(hi)))
# the same runs by other rules: counts made here from the raw runs, not with results.passes
raw = json.load(open("results/runs.json"))
def count(w, kind, ceiling, both):
    mine = [r for r in raw if r["world"] == w and r["arm"].startswith(kind + ":")]
    assert len(mine) == 100
    return sum(r["cost"] <= ceiling and (not both or r["pallets"] >= {"wilder": 9.51}.get(w, 10.95)) for r in mine)
strict = {(w, k, b): count(w, k, .5, b) for w in m for k in ("charge", "multiplier", "damped") for b in (False, True)}
js = open(os.path.join(ROOT, "src/learn/data/safe-rl-results.js"), encoding="utf8").read()
rules = json.loads(re.search(r"export const ruleRows = (.*);", js).group(1)); done += 1
assert [x[2:] for x in rules] == [[f"{count(w, k, x, False)} ({count(w, k, x, True)})" for x in (.5, .55, .6)] for w in m for k in ("charge", "multiplier", "damped")]
assert all(count(w, k, .55, True) == g(w, k)["kept"] for w, k, b in strict)
def gap(w, one, other, both):
    good = lambda k: (g(w, k)["cost"] <= .5) & ((g(w, k)["pallets"] >= {"wilder": 9.51}.get(w, 10.95)) | (not both))
    return [100 * x for x in interval(good(one), good(other))]
s = lambda w, k, b=False: strict[w, k, b]
hi, lo = [-x for x in gap("given", "multiplier", "charge", False)]          # as results.py prints it
has(f"{s('given', 'charge')} runs pass against {s('given', 'multiplier')}. The difference is {s('given', 'charge') - s('given', 'multiplier')} points (95% interval {lo:.0f} to {hi:.0f})")
lo, hi = gap("wilder", "charge", "multiplier", False); assert lo < 0 < hi
has(f"wilder load it is {s('wilder', 'charge')} against {s('wilder', 'multiplier')}, which settles nothing. With doubled pay it is {s('doubled', 'charge')} against {s('doubled', 'multiplier')}.")
has(f"{s('given', 'charge') - s('given', 'charge', True)} of those {s('given', 'charge')} runs lift too few pallets, and only {s('given', 'multiplier') - s('given', 'multiplier', True)} of the {s('given', 'multiplier')}. With both parts of the rule it is {s('given', 'charge', True)} against {s('given', 'multiplier', True)}")
has(f"charge of 2.5 makes {value(P, C, best_for_charge(P, R, C, 2.5)):.2f} knocks, and its runs end at {c['given']['cost'].mean():.2f} on average", f"at the limit itself, ends at {m['given']['cost'].mean():.2f} on average")
lo, hi = gap("doubled", "damped", "multiplier", True); assert gap("doubled", "damped", "multiplier", False)[0] > 0
has(f"runs end at {dm['doubled']['cost'].mean():.2f} knocks, and at 0.50, by knocks only, {s('doubled', 'damped')} pass against {s('doubled', 'multiplier')}", f"it is {s('doubled', 'damped', True)} against {s('doubled', 'multiplier', True)}, and that difference is not settled: {s('doubled', 'damped', True) - s('doubled', 'multiplier', True)} points, with an interval from {lo:.0f} to {hi:.0f}")
has(f"far ahead, {m['doubled']['kept']} against {c['doubled']['kept']}")
step = lambda k: data["given", t[k]["arm"]] and next(r["step"] for r in raw if r["arm"] == t[k]["arm"])
has(f"{step('charge'):g} for the charge, {step('multiplier'):g} for the multiplier and {step('damped'):g} with the proportional term"); assert {r["step"] for r in raw if r["arm"].split(":")[0] in ("free", "shield")} == {.3}
assert "np.clip(theta, -8, 8)" in open("learn.py").read(); has("clipped to the range from −8 to 8")
has(f"gives {dm['doubled']['nu_sum'].mean() / .1 / 300:.2f} knocks per shift above the limit, and {dm['doubled']['training'].mean() - .5:.2f} were counted")
has("by {:.3f}, {:.3f} and {:.3f} knocks per shift".format(*(dm[w]["training"].mean() - m[w]["training"].mean() for w in m)))
assert all(interval(dm[w]["training"], m[w]["training"])[0] > 0 for w in m)
lo, hi = spread_difference(dm["given"]["cost"], m["given"]["cost"])
has(f"higher as given, by {dm['given']['cost'].std(ddof=1) - m['given']['cost'].std(ddof=1):.3f}. Its 95% interval, {lo:.3f} to {hi:.3f}, ends close to 0")
assert all(np.prod(spread_difference(dm[w]["cost"], m[w]["cost"])) < 0 for w in ("doubled", "wilder"))
has("about {:.1f} million knocks for the multiplier and {:.1f} million for the charge. With the proportional term it was {:.1f} million, for {} settings".format(*(t[x]["knocks_spent"] / 1e6 for x in ("multiplier", "charge", "damped")), t["damped"]["settings"]))
assert t["multiplier"]["settings"] == t["charge"]["settings"] == 30
one = [6000 * d[w]["training"].mean() for d in (m, dm, c) for w in m if not (d is c and w == "doubled")]; print("knocks in one run", round(min(one)), "to", round(max(one)))
assert all(d["training"].mean() > .5 for x in (m, dm, c) for d in x.values())
s0, s3 = data["given", "shield:0"], data["given", "shield:0.3"]
assert all(data[w, "shield:0"]["jams"].sum() == 0 and data[w, "shield:0"]["kept"] == 20 for w in ("given", "wilder")) and s3["jams"].min() > 100 and data["wilder", "shield:0.3"]["jams"].min() > 100
has(f"lifts {value(P, R, under_shield(P, R, (0,), 0)):.2f} pallets, just above the 10.95")
u = np.full((6, 2, 3), 1 / 3); has(f"lifts {value(P, R, u):.2f} pallets and makes {value(P, C, u):.2f} knocks")
lo, hi = 100 * interval(dm["doubled"]["kept_each"], m["doubled"]["kept_each"])
has(f"an interval from −{-lo:.0f} to {hi:.0f} points"); print("k_P minus multiplier, doubled:", lo, hi)
has("intervals of {:.1f} to {:.1f}% and {:.1f} to {:.1f}%".format(*(100 * x for d in (dm, m) for x in exact_interval(d["doubled"]["kept"], 100))), f"it kept the limit in {dm['doubled']['kept']} of 100", f"{dm['doubled']['training'].mean():.2f} knocks per shift in training against {m['doubled']['training'].mean():.2f}")
best = best_mix(P, R, C)[0]; p, r, k = table(start_swing=.7); assert abs(.92 * best - 10.95) < .006 and abs(.92 * best_mix(p, r, k)[0] - 9.51) < .006
