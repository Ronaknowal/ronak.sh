"""python -B check_numbers.py : the study's numbers in the lesson text, against scores.json (fresh bootstrap numbers, so intervals may differ slightly)."""
import json, os, re, sys
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/rl-contracts")); sys.path.insert(0, ".")
from report import FAILED, chance_ahead, difference, iqm, normalise, redraw
text = open("../../../src/learn/data/topics/rl-contracts.jsx", encoding="utf8").read().replace("−", "-")
F = json.load(open("scores.json"))["final"]; rng = np.random.default_rng(77); STEPS = {"CartPole": 30000, "Pendulum": 60000, "Mountain Car": 60000, "Grid": 1000}
run = lambda t, l, c, k=0, n=None: np.array(F[f"{t} {l} {c} {k} {n or STEPS[t]}"]["scores"])
rows = re.findall(r"\['([A-Z][A-Za-z ]+), (\d+)', '([-\d.]+)', '([-\d.]+)', '([-\d.]+) \[([-\d.]+), ([-\d.]+)\]', '(\d+) / (\d+)'\]", text); assert len(rows) == 5
for name, limit, a, b, g, lo, hi, fa, fb in rows:
    t = "Grid" if name == "Courier grid" else name; x, y = run(t, limit, "keeps"), run(t, limit, "stops"); d = 1 if t == "Grid" else 0
    assert abs(iqm(x) - float(a)) <= .5 * 10 ** -d + 1e-9 and abs(iqm(y) - float(b)) <= .5 * 10 ** -d + 1e-9, name
    assert ((x <= FAILED[t]).sum(), (y <= FAILED[t]).sum()) == (int(fa), int(fb)), name
    print(name, limit, "page", (g, lo, hi), "again", [round(float(v), 2) for v in difference(x, y, rng)])
for t, ks in (("Pendulum", (0, 5, 17)), ("CartPole", (0, -1, -2))):
    s = [run(t, 50, "stops", k) for k in ks]
    for u, v, k in zip(s, s[1:], ks[1:]): print(t, "to", k, round((v - u).mean(), 1), np.percentile(redraw(v - u, 10000, rng).mean(1), [2.5, 97.5]).round(0))
    assert all((run(t, 50, "keeps", k) == run(t, 50, "keeps")).all() for k in ks)
a, b = run("Pendulum", 50, "keeps", 0, 200000), run("Pendulum", 50, "stops", 0, 200000); print("200,000 steps", a.mean().round(), b.mean().round(), difference(b, a, rng, lambda x: x.mean(-1)))
k = run("CartPole", 50, "keeps"); assert (round(k.min()), round(k.max()), round(k.mean())) == (14, 494, 150)
assert max(run("CartPole", 500, c).mean() for c in ("keeps", "stops")) < 140
m = [run("Mountain Car", 200, c) for c in ("keeps", "stops")]; print("Mountain Car failed or better than -400:", [int(((x <= -1000) | (x > -400)).sum()) for x in m])
print("P", np.mean([chance_ahead(run(t, l, "keeps"), run(t, l, "stops")) for t, l in (("CartPole", 50), ("Pendulum", 50), ("Mountain Car", 200), ("Grid", 20))]).round(3))
print("same runs, IQM", round(iqm(a), 1), round(iqm(b), 1), difference(b, a, rng))
for t, l in (("CartPole", 50), ("CartPole", 500), ("Pendulum", 50), ("Mountain Car", 200), ("Grid", 20)):
    x, y = (100.0 * (run(t, l, c) <= FAILED[t]) for c in ("keeps", "stops")); print("failed, percent", t, l, [round(float(v), 1) for v in difference(x, y, rng, lambda z: z.mean(-1))])
out = open("report.py.stdout.txt", encoding="utf8").read(); parts = out.split("CartPole keeps, limit 50")[0].splitlines()
print("intervals for differences in report.py's output:", sum(line.count("[") for line in parts if re.match(r"(CartPole|Pendulum|Mountain Car|Grid), \d|  (CartPole|Pendulum|Mountain Car|Grid), \d|  difference|  with CartPole| +-?\d+: keeps| +IQM: keeps|  Pendulum, 200|  the same runs", line)))
t = json.load(open("scores.json"))["tuning"]["CartPole 50 stops 0 30000"]; print("tuning", t["0.1"], t["0.5"])
