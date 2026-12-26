"""python -B check_claims.py <page.txt> : labs against separate Python, numbers of the page against the programs and results.json."""
import json, math, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/contrastive"))
PAGE = os.path.abspath(sys.argv[1]); sys.path.insert(0, CODE); os.chdir(CODE)
import lineup
from ssl_eval import interval
J = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
assert abs(J["truth"] - lineup.shared_bits()) < 1e-12
for k, r, all_, got, name in J["bound"]: assert abs(got - lineup.proves(k, r, lookalikes=all_)) < 1e-9, (k, name, all_)
for tau, near, p, eff in J["push"]:
    q = lineup.shares([.8, near, .5, .1, -.4], tau); assert np.allclose(p, q) and abs(eff - lineup.effective_strangers(q)) < 1e-9
print("labs agree:", len(J["bound"]), "bound states,", len(J["push"]), "push states; oldest keys", J["stale"])

page = re.sub(r"\s+", " ", open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ")); bad = []
def need(*texts):
    for t in texts:
        if str(t) not in page: bad.append(t)
f3 = lambda x: "%.3f" % x
def gap(a, b, k):
    mid, lo, hi = interval(np.array(R[a][k]) - np.array(R[b][k])); return f"{f3(mid)} ({f3(lo)} to {f3(hi)})"
# exact part
truth, best = lineup.shared_bits(), lineup.best_ratio()
need("%.2f bits" % truth, "207", "21.6", "0.104", "3.45 bits", "2.98 to 3.87", "22%", "10.8 bits")
for tau, n, loss in ((1, "3.50", "1.236"), (.2, "1.78", "0.622"), (.05, "1.04", "0.129")):
    p = lineup.shares([.8, .7, .5, .1, -.4], tau); assert "%.2f" % lineup.effective_strangers(p) == n and "%.3f" % -math.log(p[0]) == loss; need(n, loss)
need("%.3f" % math.log(255)); assert abs(127 * 2 / 24 - 10.58) < .01
# measured part
P = json.load(open("results.json")); R = P["arms"]; m = lambda a, k: f3(np.mean(R[a][k]))
need(m("k1", "colour"), m("k0", "colour"), m("k1", "pattern"), m("k0", "pattern"), gap("k0", "k1", "pattern"), m("k1", "loss"), m("k0", "loss"), m("k0", "hlight"), m("k0", "rawlight"), m("none", "hlight"), m("tau1long", "hall"), m("k0long", "hall"), m("m0.0", "hall"), m("m0.9", "hall"))
for a in ("k1", "k0", "look-alikes", "random", "none", "linear", "l32", "m0-same", "m0.9-same", "renewed", "one1", "k0long", "m0.99", "m0.999", "one0", "untrained", "pixels", "handmade"): need(m(a, "h5"), m(a, "hall"))
for t in ("0.03", "0.05", "0.1", "0.2", "0.5", "1"): need(*[m("tau" + t, k) for k in ("hall", "pattern", "colour")])
need(gap("look-alikes", "random", "h5"), gap("look-alikes", "random", "hall"), m("sup5", "h5"))
for name, arm in P["digit_rows"]: need(m(arm, "h1"), m(arm, "h5"))
GAPS = """d-look-alikes d-random h1
d-tau0.5 d-pixels h1
d-tau0.5 d-sup h1
d-tau0.5 d-tau0.1 h1
handmade k0 h5
handmade k0 hall
handmade k0long h5
k0 k1 pattern
k0 none h5
k0 none hall
k0long handmade hall
linear none h5
linear none hall
look-alikes random h5
look-alikes random hall
look-alikes-same random-same h5
look-alikes-same random-same hall
m0.99 l32 h5
m0.99 l32 hall
m0.99 one0 hall
one0 one1 hall
random k0 h5
renewed m0-same hall
m0.99 renewed hall
sup5 k0 h5
tau0.1 tau0.05 hall
tau0.1 tau1 hall
k0 k1 colour
linear handmade hall
handmade linear h5
sup5 linear h5
sup5 k0long h5"""
z = interval(np.array(R["k0"]["zall"]) - np.array(R["k0"]["hall"])); need("%.3f (%.3f to %.3f)" % z)
stop = [x for x in R["m0.0"]["loss"] if abs(x - math.log(1025)) < .01]; assert len(stop) == 4 and len([x for x in R["m0-same"]["loss"] if abs(x - math.log(1025)) < .01]) == 10
rest = sorted(set(R["m0.0"]["loss"]) - set(stop)); need("only 4 of the 10 drawers", "between %.2f and %.2f" % (rest[0], rest[-1]))
assert round(100 * (1 - (1 - 32 / 3000) ** 32)) == 29; need("about 29%")
moved = [(a, b) for a, b in zip(R["k0"]["hall"], R["tau0.1"]["hall"]) if a - b > .1]; assert [(f3(a), f3(b)) for a, b in moved] == [("0.697", "0.570")]; need("from .697 to .570")
for line in GAPS.splitlines(): need(gap(*line.split()))
print(len(GAPS.splitlines()), "differences with intervals compared")
print("numbers missing from the page:", bad)
