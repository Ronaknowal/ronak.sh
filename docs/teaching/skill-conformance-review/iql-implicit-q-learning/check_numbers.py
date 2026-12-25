"""python -B check_numbers.py : numbers printed on the page against the programs and their saved results."""
import json, os, re, sys
import numpy as np
from math import comb
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/iql.jsx"), encoding="utf8").read()
os.chdir(os.path.join(ROOT, "public/learn-code/iql"))
sys.path.insert(0, os.getcwd())
from expectile import expectile as ex
from table_iql import two_fits, weighted_clone
bad = done = 0


def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page:
            bad += 1
            print("NOT ON THE PAGE:", t)


for name, block in re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S):
    saved = open(name.replace(".py", ".stdout.txt"), encoding="utf8").read().replace("\r", "").strip()
    done += 1
    bad += block.strip() != saved
    print("output of", name, "ok" if block.strip() == saved else "DIFFERS")
if "@@" in page: bad += 1; print("placeholders left:", re.findall(r"@@\w+", page))
# sections 1 to 6
juice = lambda t: ex([0, 5], [45, 10], t)
for t in (.5, .5625, .7, .9, .99):
    has(f"['{t}', '{juice(t):.2f}', '{.9 * juice(t):.2f}'")
assert abs(.9 * juice(.5625) - 1) < 1e-12 and .9 * juice(.6) > 1
has(f"50/55 = {50/55:.2f}", f"0.9 · 0.91 = {.9*50/55:.2f}", f"which is 5 times {juice(.9)/5:.3f}")
def lucky(n):                      # chance that the mean of n tries (5 with chance 0.1) is above 1
    return sum(comb(n, k) * .1 ** k * .9 ** (n - k) for k in range(n + 1) if 5 * k > n)
for n, s in ((1, "10%"), (3, "27%"), (10, "7.0%"), (20, "4.3%"), (50, "0.9%"), (100, "0.08%")):
    x = 100 * lucky(n)
    assert f"{x:.{len(s.split('.')[1])-1 if '.' in s else 0}f}%" == s, (n, x)
    has(f"['{n}', '{s}']")
b, q = np.array([[45, 10]]) / 55, np.array([[0., 5.]])
print("ferment by sharpness", [round(100 * weighted_clone(q, np.array([juice(.9)]), b, c)[0, 1], 1) for c in (0, .3, 1, 3)])
two = lambda cap: weighted_clone(np.array([[2., 4.]]), np.zeros(1), np.array([[.9, .1]]), 3, cap)[0, 1]
print("cap", two(100), two(np.inf), " 10*0.81^7", 10 * .81 ** 7)
new = lambda n, t: ex([0, 5], [1000, n], t)
assert new(111, .9) <= 2.5 < new(112, .9); has(f"to only {new(10, .9):.2f}")
assert abs(ex([5, 0], [1, 9], 9 / 13) - 1) < 1e-12
# section 9: the prose against the saved results
import tables, cart
from compare import STORE, joined, load, value0
from tables import bootstrap
tables.SIZES = (100, 200, 300, 1000, 3000)
r = tables.summary()
J = lambda arm: [r[n, arm]["joined"] for n in tables.SIZES[:4]]
has("joined {}, {}, {} and {}. IQL joined {}, {}, {} and {}.".format(*J("allowed_actions"), *J("iql")))
gap = [r[n, "allowed_actions"]["joined"] - r[n, "cql"]["joined"] for n in (100, 200, 300)]
has("behind the gate by {}, {} and {} notebooks".format(*gap))
assert all(r[n, "cql"]["minus_gate_interval"][1] < 0 for n in (100, 200, 300))
assert all(r[n, "iql"]["minus_gate_interval"][1] >= -1e-9 for n in tables.SIZES)                # never settled against IQL either
assert not any(r[n, "iql"]["minus_gate_interval"][0] > 0 for n in tables.SIZES)                 # IQL never beats the gate
assert all(r[n, a]["joined"] == 0 for n in tables.SIZES for a in ("clone", "one_step"))
assert [r[n, "best_trips"]["joined"] for n in tables.SIZES] == [0, 0, 0, 0, 1]
trips = {n: load(f"final-{n}.json")["arms"]["best_trips"]["choices"] for n in (300, 1000)}
fairs = sum(c[0] > STORE for c in trips[1000])                         # counted from the policies, not from the values
poor = int((value0(trips[1000]) < 1 - 1e-9).sum())
has(f"earns only {r[300, 'best_trips']['mean_value']:.2f}, and at 1,000 only {r[1000, 'best_trips']['mean_value']:.2f}",
    f"{poor} of the 100 clones earn less than selling at once, {fairs} of them because they go to a fair in month 0")
assert all(value0([c])[0] < 1 for c in trips[1000] if c[0] > STORE)
won = {n: [e["joined"] for e in load(f"tune-{n}.json")["best_trips"]["tried"] if e["setting"]["share"] == 0.1] for n in (300, 1000)}
assert won == {300: [2], 1000: [1]} and all(r[n, "best_trips"]["setting"] == {"share": 0.1} for n in (300, 1000))
def pair(n, a, b):
    d = joined(load(f"final-{n}.json")["arms"][a]["choices"]).astype(int) - joined(load(f"final-{n}.json")["arms"][b]["choices"])
    return (d.sum(), *(round(x) for x in 100 * bootstrap(d)))
has("IQL joined {} more than CQL at 200 barrels (interval {} to {}) and {} more at 300 ({} to {}). At 100 it joined {} more (−{} to {})".format(
    *pair(200, "iql", "cql"), *pair(300, "iql", "cql"), *(abs(x) for x in pair(100, "iql", "cql"))))
at = {e["setting"]["sharpness"]: e["joined"] for e in load("tune-100.json")["iql"]["tried"] if e["setting"]["tau_V"] == 0.999}
one = [e["joined_from"]["0"] for e in load("dial-100.json") if (e["tau_V"], e["sharpness"]) == (0.999, 1)][0]
has(f"by a single one, {at[3]} against {at[1]} for sharpness 1. On the fresh notebooks sharpness 1 joined {one}, as many as the gate")
assert one == r[100, "allowed_actions"]["joined"] and at[3] == at[1] + 1
more = {}
for e in load("more-notebooks.json"):
    d = joined(e["allowed_actions"]).astype(int) - joined(e["iql"]); more.setdefault(e["barrels"], []).append((100 * d.mean(), 100 * bootstrap(d)[0]))
assert all(m >= 10 and low > 0 for m, low in more[200]) and all(low > 0 for m, low in more[300]) and sum(m >= 10 for m, _ in more[300]) == 2
assert sum(low > 0 for _, low in more[100]) == 1 and all(m < 10 for m, _ in more[100])
c = load("checks.json")["true_averages"]
g = {(e["averages"], e["sharpness"]): joined(e["choices"]).astype(int) for e in c}
n = {k: int(v.sum()) for k, v in g.items()}
q = 100 * bootstrap(g["logged averages", 1] - g["logged averages", 30])
has(f"{n['logged averages', 1]} notebooks were joined at sharpness 1 and only {n['logged averages', 30]} at sharpness 30, a difference of 30 (95% interval {q[0]:.0f} to {q[1]:.0f})",
    f"Then {n['true averages', 1]} were joined at sharpness 1 and {n['true averages', 30]} at sharpness 30")
dial = load("dial-300.json")
for s in (.3, 1, 3, 10, 30):
    column = [e["joined_from"]["0"] for e in dial if e["sharpness"] == s]
    assert column == sorted(column)
beats = 0
for kind in ("mixed", "random", "careful"):
    for hours in (2000, 8000):
        d = load(f"cart-final-{kind}-{hours}.json")
        m, lo, hi = cart.middle(np.array(d["iql"]["scores"]) - np.array(d["allowed_actions"]["scores"]))
        o, ol, oh = cart.middle(np.array(d["iql"]["scores"]) - np.array(d["one_step"]["scores"]))
        beats += lo > 0
        if (kind, hours) == ("mixed", 2000): has(f"{-m:.1f} points behind (interval {-hi:.1f} to {-lo:.1f} behind)")
        if (kind, hours) == ("mixed", 2000):
            s = {a: np.array(v["scores"]) for a, v in d.items()}
            x, y = cart.middle(s["cql"] - s["iql"]), cart.middle(s["best_trips"] - s["iql"])
            has("CQL is {:.1f} points above IQL ({:.1f} to {:.1f})".format(*x), "is {:.1f} points above IQL ({:.1f} to {:.1f})".format(*y))
            assert x[0] < 10 < y[0]
        if (kind, hours) == ("random", 8000): has(f"by {o:.1f} points ({ol:.1f} to {oh:.1f})")
        if (kind, hours) == ("random", 2000): assert abs(m) < 10 and abs(o) < 10
assert beats == 0
assert sum(any(v not in {g[k] for g in cart.GRIDS["iql"]} for k, v in load(f"cart-tune-{k2}-{h}.json")["iql"]["chosen"].items()) for k2 in ("mixed", "random", "careful") for h in (2000, 8000)) == 3
print(done, "checks,", bad, "bad"); sys.exit(bad > 0)
