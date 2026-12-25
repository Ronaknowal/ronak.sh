"""python -B check_numbers.py : the numbers printed on the page against the programs and their saved results."""
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/hierarchical-rl.jsx"), encoding="utf8").read()
os.chdir(os.path.join(ROOT, "public/learn-code/hierarchical-rl"))
sys.path.insert(0, os.getcwd())
import whistle_tables as t
from fields import GAMMA, GATE, S, START, TROUGH, distances
bad = done = 0


def has(*texts):
    global bad, done
    for x in texts:
        done += 1
        if x not in page:
            bad += 1
            print("NOT ON THE PAGE:", x)


outputs = re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S)
for name, block in outputs:
    saved = open(name.replace(".py", ".stdout.txt"), encoding="utf8").read().replace("\r", "").strip()
    done += 1
    bad += block.strip() != saved
    print("output of", name, "ok" if block.strip() == saved else "DIFFERS")
assert len(outputs) == 8
n = lambda x: f"{x:,.0f}"
med, iv = t.median, t.interval
same = {g: [t.solved(t.load(f"same-{g}-9001"), i) for i in range(4)] for g in ("trough", "gate")}
own = {g: {a: t.solved(t.own(g, a)) for a in t.SETTINGS[g]} for g in ("trough", "gate")}
assert all((same[g][0] == same[g][1]).all() for g in same)
def paired(g, a, b):
    d = same[g][a] - same[g][b]
    lo, hi = iv(med, d)
    return n(med(d)), f"{n(lo)} to {n(hi)}"
x = paired("trough", 0, 2); has(f"by {x[0]} steps for the trough (median difference, 95% interval {x[1]})")
x = paired("gate", 0, 2); has(f"by {x[0]} for gate s ({x[1]})")
x = paired("trough", 2, 3); has(f"by {x[0]} steps against the whole update for the trough ({x[1]})")
x = paired("gate", 2, 3); has(f"by {x[0]} for gate s ({x[1]}), which is one")
w = same["trough"][0] - same["trough"][2]; has(f"sooner in {(w > 0).sum()} runs and later in {(w < 0).sum()}")
def ratio(g, a, b):
    p, q = own[g][a], own[g][b]
    lo, hi = iv(lambda u, v: med(u) / med(v), p, q)
    return f"{med(p) / med(q):.1f}", f"{lo:.1f} to {hi:.1f}"
T, G = own["trough"], own["gate"]
x = ratio("trough", "moves", "gates"); has(f"needs {n(med(T['gates']))} steps, against {n(med(T['moves']))} for", f"{x[0]} times sooner (95% interval {x[1]})")
x = ratio("trough", "gates", "gates, whole"); has(f"the figure is {n(med(T['gates, whole']))}, so {x[0]} times sooner again ({x[1]})")
def share(g):
    f = lambda m, a, b: (med(m) - med(a)) / (med(m) - med(b))
    o = own[g]
    return [round(100 * v) for v in (f(o["moves"], o["gates"], o["gates, whole"]), *iv(f, o["moves"], o["gates"], o["gates, whole"]))]
a, lo, hi = share("trough"); has(f"{a}% are saved without giving them any value ({lo}% to {hi}%)")
a, lo, hi = share("gate"); has(f"about the same, {a}% ({lo}% to {hi}%)")
x = ratio("gate", "gates", "gates, whole"); has(f"needs {n(med(G['gates, whole']))} steps instead of {n(med(G['gates']))}, still {x[0]} times sooner ({x[1]})")
late = lambda v: int((v == t.LATE).sum())
paths = lambda g, a: [r["path"][0] for r in t.own(g, a) if not r["solved"][0]]
assert late(G["gates, whole"]) == 1 and paths("gate", "gates, whole") == [27] and paths("trough", "moves, replay") == [23] * 3 and late(G["moves, replay"]) == 0
has("in 1 run of 100 it was not done by 60,000: its way had 27 steps", f"in {n(med(T['moves, replay']))} steps, and 3 runs of 100")
x = ratio("trough", "moves", "moves, replay"); has(f"is {x[0]} times sooner than moves without it ({x[1]})")
assert late(T["corners"]) == 100 and late(G["corners"]) == 99
for k in (0, 1, 3, 92):
    lo, hi = t.exact(k, 100)
    has(f"{100 * lo:.1f} to {100 * hi:.1f}%" if k in (3, 92) else f"0 to {100 * hi:.1f}%")
d = med(T["moves, replay"]) - med(T["gates, whole"]); lo, hi = iv(lambda u, v: med(u) - med(v), T["moves, replay"], T["gates, whole"])
has(f"it is {n(med(T['moves, replay']))} steps against {n(med(T['gates, whole']))}", f"from {n(-lo)} steps in favour of replay to {n(hi)} against it")
d = med(G["moves, replay"]) - med(G["gates, whole"]); lo, hi = iv(lambda u, v: med(u) - med(v), G["moves, replay"], G["gates, whole"])
has(f"it is {n(med(G['moves, replay']))} against {n(med(G['gates, whole']))}", f"by {n(d)} steps ({n(lo)} to {n(hi)}), about {med(G['moves, replay']) / med(G['gates, whole']):.0f} times")
late10 = lambda v: np.percentile(v, 90, axis=-1); print("slowest tenth", [(late10(T[a]), iv(late10, T[a])) for a in ("moves, replay", "gates, whole")])
has("more than about 36,000 steps (16,000 to 47,000)", "about 9,600 (8,500 to 11,000)")
order = {k: np.array(v) for k, v in json.load(open("results/goal-order.json")).items()}; m = lambda k: 100 * np.median(order[k])
has(f"stands at {m('own goal, first step to last'):.1f}% instead of {m('own goal, last step to first'):.1f}%", f"does not help: {m('older walks, whole and backwards'):.1f}% again", f"now with later goals, reach {m('later goals of older walks, random order'):.0f}%")
u, v = order["later goals of older walks, random order"], order["4 rows of older walks, random order"]; lo, hi = iv(lambda p, q: med(p) - med(q), u, v)
has(f"that is {100 * (med(u) - med(v)):.0f} points more ({100 * lo:.0f} to {100 * hi:.0f})")
single = lambda k, g: -k + 10 * g - (-sum(g ** i for i in range(k)) + 10 * g ** k)
has(f"the error is {single(3, .5):.2f} when both times are 3, and at 7 it has turned into −{-single(7, .5):.2f}"); assert all(single(k + 1, .9) > single(k, .9) for k in range(1, 7))
has("0 of 100 runs solved the trough and 1 of 100 solved gate s")
x = ratio("trough", "moves", "keep"); has(f"was {x[0]} times sooner than single moves for the trough ({x[1]})")
has(f"slower for gate s: {n(med(G['keep']))} steps against {n(med(G['moves']))}")
assert t.SETTINGS["trough"]["moves"] == t.SETTINGS["gate"]["moves"] == 1.0 and all(v == 1.0 for v in t.SETTINGS["goals"].values())
first = open("first_arrival.stdout.txt").read()
assert re.search(r"moves and gates +cut at 300 steps +2,702", first) and re.search(r"moves +cut at 300 steps +2,233", first)
w8 = json.load(open("results/waits.json"))
assert [int(w8[k][g] + 0.5) for k in ("moves", "gates") for g in (GATE, TROUGH)] == [895, 1075, 43, 2518]; assert round(w8["moves"][GATE] / w8["gates"][GATE]) == 21
g = {a: np.array([r["share"] for r in t.load(f"goals-{a}-1.0-9201")]) for a in ("own", "older", "random", "later")}
p = lambda a, k: 100 * np.median(g[a][:, k // 1000 - 1])
def gap(a, b, k):
    u, v = g[a][:, k // 1000 - 1], g[b][:, k // 1000 - 1]
    return 100 * (np.median(u) - np.median(v)), *(100 * iv(lambda q, r: med(q) - med(r), u, v))
has(f"from {p('later', 20000):.0f}% of all pairs", f"older walks it is {p('older', 20000):.0f}%", f"between, with {p('random', 20000):.0f}%")
d = gap("later", "older", 20000); has(f"The difference is {d[0]:.0f} points (95% interval over 30 runs, {d[1]:.0f} to {d[2]:.0f})")
d = gap("older", "own", 20000); has(f"{p('older', 20000):.1f}% against {p('own', 20000):.1f}%", f"from −{-d[1]:.1f} to {d[2]:.1f} points")
d = gap("older", "own", 40000); has(f"ahead by {d[0]:.0f} points ({d[1]:.0f} to {d[2]:.0f})")
d = gap("later", "random", 20000); has(f"is {d[0]:.0f} points after 20,000 steps ({d[1]:.0f} to {d[2]:.0f})")
d = gap("later", "random", 40000); has(f"and {d[0]:.0f} points after 40,000 ({d[1]:.0f} to {d[2]:.0f})")
full = [r["share"][4] for r in t.load("goals-all-1.0-9201")]; has(f"(median of 10 runs: {100 * np.median(full):.1f}%)")
q = json.load(open("results/plank.json"))
took = {k: sum(a > b for a, b in v) for k, v in q.items()}
assert took == {"later 0": 0, "later 1": 0, "later 3": 3, "later 4": 92, "random 4": 0}
has("92 of 100 (95% interval 84.8 to 96.5%) end up on the plank, and the 100 dogs earn 0.525", "3 of 100", "0 of 100")
oc = {m: np.array(json.load(open(f"results/option-critic-{m}.json"))) for m in ("0.0", "0.01", "0.05")}
has(f"at most {100 * max(v[:, 400, 2].max() for v in oc.values()):.0f}% of the steps")
end = np.concatenate([v[:, 400, 0] for v in oc.values()]); print("spread of the end values", round(end.max() - end.min(), 4), "option length", (1 / oc["0.05"][:, 400, 1]).round(1), (1 / oc["0.0"][:, 400, 1]).round(1))
assert end.max() - end.min() < 0.0035
v = GAMMA ** (distances(TROUGH)[START] - 1); has(f"{v:.3f} against ({v:.3f} − 1)/0.05 = −{(1 - v) / .05:.2f}")
has(f"= 250/300 = 0.833" if "= 250/300 = 0.833" in page else "250/300 = 0.833", "0.95^4=0.8145")
print(done, "checked,", bad, "bad")
