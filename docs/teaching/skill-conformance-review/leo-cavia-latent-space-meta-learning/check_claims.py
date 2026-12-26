"""python -B check_claims.py : compares the numbers on the page with the saved results. Writes nothing. Each line names what the number means."""
import hashlib, json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = "public/learn-code/small-codes/"
read = lambda p: open(p, encoding="utf-8").read()
load = lambda n: json.load(open(P + n))
page = re.sub(r"\s+", " ", read("src/learn/data/topics/small-codes.jsx")).replace("−", "-")
T, D, O, G, S = load("results.json")["table"], load("results.json")["difference"], load("outside.json"), load("reading.json"), load("settings.json")
M = json.load(open("public/learn-code/maml/results.json"))["table"]
n = 0


def has(text, what, times=None):
    global n
    n += 1; c = page.count(text)
    assert c and (times is None or c == times), (what, text, c)


f = lambda v: f"{v:.3f}"
mean = lambda k: f(np.mean(T[k]["runs"]))
q = lambda *v: ", ".join(f"'{x}'" for x in v)
def iv(v):
    m, h = np.mean(v), 2.262 * np.std(v, ddof=1) / 10 ** .5
    return f"{f(m)} ({f(m - h)} to {f(m + h)})"

assert hashlib.sha256(open(P + "sine_tasks.py", "rb").read()).hexdigest() == "85df90875d1d28720cf31999053509d2a28676d5143027bba47fc9d6d54aafc2"
has(re.sub(r"\s+", " ", read(P + "shirt.stdout.txt")).strip(), "output of shirt.py", 1)
sys.path.insert(0, P)
from shirt import SIZES, fit
z, s = fit(SIZES, np.array([4., 6, 0, 0]), np.array([1, 0, 0, 0]), .1, 1)
assert np.allclose([z[0], s[0], s[1]], [.8, 1.6, 2.4]); has("tall = 0.8", "first step on the sizes", 1)
assert 40 + 40 + 1600 + 40 + 40 + 1 == 1761 and round(1761 / 2) == 880; has("880 times smaller", "storage", 1)

# main table
row = lambda a: q(mean(f"{a},5,1"), mean(f"{a},5,10"), mean(f"{a},10,10"))
for a, name in (("free", "'40 free biases', '40', '5,000'"), ("code40", "'code of 40, first layer', '40', '5,000'"), ("code2", "'code of 2, first layer', '2', '5,000'"),
                ("code2@15000", "'the same, trained as long as MAML', '2', '15,000'"), ("last2", "'code of 2, last layer', '2', '5,000'")):
    has(f"[{name}, {row(a)}]", a, 1)
m = lambda k: f(np.mean(M[k]["mean"]))
has("'nothing: the average curve', '0', 'none', " + q(m("average,5"), m("average,5"), m("average,10")), "average curve", 1)
for a, name in (("joint", "all weights, joint training"), ("maml", "all weights, MAML")):
    has(f"'{name}', '1,761', '15,000', " + q(m(f"{a},5,1"), m(f"{a},5,10"), m(f"{a},10,10")), a, 1)
flat = lambda a, b: q(*(f"no steps: {x}" for x in (a, a, b)))
has(flat(mean("last2 solved,5"), mean("last2 solved,10")), "last layer by least squares", 1)
has(flat(m("smooth,5"), m("smooth,10")), "smooth curve", 1); has(flat(m("curves10000,5"), m("curves10000,10")), "learned curves, both tables", 2)
has("['for comparison: two learned curves, by least squares', " + q(*["no steps: " + m("curves10000,5")] * 4, *["no steps: " + m("curves10000,10")] * 2) + "]", "learned curves, section 6", 1)
r = np.mean(T["last2,5,10"]["runs"]) / np.mean(M["curves10000,5"]["mean"]); assert 9 < r < 11; has("about a tenth of the error of the best network in this table after ten steps", "learned curves against the best network", 1)

# what makes the difference
for a in ("code2", "fixed2", "code40", "fixed40", "free"):
    has(f"'{iv(T[a + ',5,10']['runs'])}'", a + " with interval", 1)
has(f"The error stays at {mean('code1,5,10')}", "code of one", 1); has(f"reach {mean('code10,5,10')} and {mean('code40,5,10')}, a little worse", "longer codes", 1)
assert D["code2 - code10,5,10"]["over runs"][1] < 0 and D["code2 - code40,5,10"]["over runs"][1] < 0
for k in ("code2 - code10,10,10", "code2 - code40,10,10"): assert D[k]["over runs"][0] < 0 < D[k]["over runs"][1], k
has(f"{mean('code2,10,10')}, {mean('fixed2,10,10')}, {mean('code40,10,10')}, {mean('fixed40,10,10')} and {mean('free,10,10')} in the order", "ten points", 1)
e = lambda a: np.mean(T[a + ",5,10"]["runs"]); assert 1.8 < e("free") / e("code40") < 2.2 and 1.8 < e("fixed40") / e("code40") < 2.2; has("about twice the error", "free against learned wiring", 1)
d = D["code2@15000 - maml@15000,5,10"]; neg = lambda v: f"{f(-v[1])} to {f(-v[0])}"
has(f"ahead of MAML by {f(-d['mean'])} with 5 points (95% interval {neg(d['over runs'])} over the runs, {neg(d['over tasks'])} over the tasks)", "main question", 1)
assert np.mean(T["code2@15000,5,10"]["runs"]) <= .5 * np.mean(M["maml,5,10"]["mean"])

# settings
t = {(x["arm"], x["outer"], x["inner"]): x["5,10"]["error"] for x in S["trials"] if x["steps"] == 5000}
has(f"further behind: {f(t['fixed40', .003, 1])} and {f(t['free', .003, .1])} on the validation tasks, against {f(t['code2', .003, 1])}", "common outer step", 1)
has("were " + ", ".join(f(t["code2", .003, a]) for a in (.01, .1, 1)) + f" and {f(t['code2', .003, 10])}", "inner steps of the code", 1)
has(f"from {f(t['free', .003, .01])} (step 0.01) to {f(t['free', .003, .1])} (0.1) and {f(t['free', .003, 1])} (1)", "inner steps of the free biases", 1)
for a in ("free", "fixed40"): assert min((v, k) for k, v in t.items() if k[0] == a)[1][1] == .01, a

# reading the code
def med(what, c):
    v = np.array(G[what])[:, c]; return f"{np.median(v):.2f} ({v.min():.2f} to {v.max():.2f})"
for name, what, c in (("A cos b", "mix from code", 0), ("A sin b", "mix from code", 1), ("height A", "height and shift from code", 0), ("shift b", "height and shift from code", 1)):
    has(f"['{name}', " + q(med("trained,10," + what, c), med("untrained,10," + what, c)) + "]", name, 1)
back = np.median(np.array(G["trained,10,code from mix"]), 0); has(f"medians {back[0]:.2f} and {back[1]:.2f}", "the other way round", 1)
c = load("dials.json"); has(f"lies anywhere from {min(c):.2f} to {max(c):.2f}", "first dials of two runs", 1)

# first guess
for a, name in (("last2", "zero"), ("guess2", "a first guess")):
    has(f"['{name}', " + q(*(mean(f"{a},{k}") for k in ("5,0", "5,1", "5,10", "5,100", "10,10", "10,100"))) + "]", name, 1)
d = D["guess2 - last2,5,10"]; assert d["over runs"][0] < 0 < d["over runs"][1] and D["guess2 - last2,10,10"]["over runs"][1] < 0
has(f"difference {f(d['mean'])}, 95% interval {f(d['over runs'][0])} to {f(d['over runs'][1])} over the runs", "guess against zero", 1)

x = np.subtract(T["guess2,5,100"]["runs"], T["last2,5,100"]["runs"]); h = 2.262 * x.std(ddof=1) / 10 ** .5
assert x.mean() + h < 0; has(f"ahead again ({f(x.mean())}, interval {f(x.mean() - h)} to {f(x.mean() + h)})", "guess against zero, 100 steps", 1)
t10 = {(x["arm"], x["outer"], x["inner"]): x["10,10"]["error"] for x in S["trials"] if x["steps"] == 5000}
k, g = ("last2", .003, .1), ("guess2", .003, .1); has(f"{f(t[k])} (5 points) and {f(t10[k])} (10 points) from zero, {f(t[g])} and {f(t10[g])} with the guess", "both starts at the same settings", 1)
sm = np.mean(M["smooth,10"]["mean"]); beaten = [np.mean(T[a + ",10,10"]["runs"]) for a in ("free", "code1", "code2", "code10", "code40", "fixed2", "fixed40", "code2@15000")]
assert sm < min(beaten) and sm > np.mean(T["last2,10,10"]["runs"]); has(f"With 10 it has {f(sm)} and is ahead", "smooth curve, 10 points", 1)
for key, w in O.items():
    if key != "family,10": assert np.mean(w["smooth curve"]["runs"]) == min(np.mean(v["runs"]) for v in w.values()), key

# outside
o = lambda k, a: f(np.mean(O[k][a]["runs"]))
arms = ("code,100", "code network, all weights,100", "maml,100", "learned curves", "smooth curve")
for w, name in (("family", "from the family"), ("lifted", "lifted"), ("fast", "fast"), ("line", "line")):
    has(f"['{name}', " + q(*(o(w + ",100", a) for a in arms)) + "]", w, 1)
has(f"an error of {o('family,10', arms[0])} after 100 steps, the same network with all weights {o('family,10', arms[1])}", "family, ten points", 1)
has(f"the code has {o('lifted,10', arms[0])}, all weights {o('lifted,10', arms[1])}, and the smooth curve {o('lifted,10', arms[4])}", "lifted, ten points", 1)
has(f"The two learned curves have {o('family,10', arms[3])} here (learned from 1,000 past tasks; the 0.002 of section 4 came from 10,000), the smooth curve {o('family,10', arms[4])}", "rivals, family, ten points", 1)
has(f"{o('family,100', arms[2])} against {o('family,100', arms[0])} for the code", "MAML ahead with 100 family points", 1)

o = read("docs/teaching/skill-conformance-review/leo-cavia-latent-space-meta-learning/reach.stdout.txt")
line = next(x for x in o.splitlines() if x.startswith("lifted sine, dials up to 20.0")); e = re.findall(r"error ([\d.]+)", line)
has(f"The best has an error of {float(e[0]):.2f}. That is far better than the {float(e[2]):.2f} where", "search over all settings (output of check_reach.mjs)", 1)

e = re.search(r"found ([\d.]+) at (-[\d.]+), (-[\d.]+);.*error ([\d.]+)", read("docs/teaching/skill-conformance-review/leo-cavia-latent-space-meta-learning/line.stdout.txt")).groups()
has(f"A code with error {e[0]} exists, but far away, at about ({round(float(e[1]))}, {round(float(e[2]))}), and 100 steps from zero end at {float(e[3]):.2f}", "straight line (output of check_line.mjs)", 1)

assert (round(.127 / .075, 1), round(.112 / .075, 1)) == (1.7, 1.5); has("with 1.7 and 1.5 times the error of the code of 40", "reviewer's longer runs (data-provenance.md)", 1)

# published numbers, typed again from the papers (tables 1 and 3 of CAVIA, tables 1 and 2 of LEO)
has("0.84, 0.21, 0.20 and 0.19", "CAVIA, table 1", 1); has("MAML has 0.33, and with 2, 3 and 50 extra inputs of its own 0.24, 0.24 and 0.23", "MAML in CAVIA's table 1", 1)
has(f"with 10 points it is {mean('maml@15000,10,10')} against {mean('code2@15000,10,10')}", "the same distance here", 1); has("63.15% against 59.05%", "CAVIA, table 3", 1); has("65.85% with 512 filters", "CAVIA, table 3", 1)
leo = {"Meta-SGD": (54.24, 70.86, 62.95, 79.34), "first guess only": (60.33, 74.53, 65.17, 78.77), "guess and steps on the code": (61.62, 77.46, 66.14, 80.89), "random start, then steps on the code and on the weights": (61.01, 77.27, 65.39, 80.83), "LEO: guess, then steps on the code and on the weights": (61.76, 77.59, 66.33, 81.44)}
for name, v in leo.items(): has(f"['{name}', " + q(*(f"{x:.2f}" for x in v)) + "]", name, 1)
share = [(b - a) / (c - a) for a, b, c in zip(leo["Meta-SGD"], leo["first guess only"], leo["LEO: guess, then steps on the code and on the weights"])]
assert all(0 < b - a < 1 for a, b in zip(*list(leo.values())[-2:])); has("adds less than one point in every column", "the guess once steps follow", 1)
assert share[0] > .5 and share[2] > .5 and share[1] < share[0] and share[3] < 0
print(n, "statements agree")
