"""python -B check_programs.py : practice answers and numbers quoted in the lesson, computed without solvers.py where possible."""
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
CODE = "public/learn-code/value-iteration/"
PAGE = open("src/learn/data/topics/value-iteration.jsx", encoding="utf8").read()
count = 0


def near(a, b, tol=0.005):
    global count
    count += 1
    assert np.allclose(a, b, atol=tol, rtol=0), (a, b)


def says(text):
    global count
    count += 1
    assert text in PAGE, text


def value(P, r, g):
    return np.linalg.solve(np.eye(len(r)) - g * np.array(P, float), np.array(r, float))


# practice 1: P, r per action. home: fish, sail; island: fish, return
H, I = {"fish": ([1, 0], 2), "sail": ([0, 1], 0)}, {"fish": ([.5, .5], 6), "return": ([1, 0], 1)}
def boat(h, i):
    v = value([H[h][0], I[i][0]], [H[h][1], I[i][1]], .5)
    return v, {a: r + .5 * np.dot(p, v) for a, (p, r) in H.items()}, {a: r + .5 * np.dot(p, v) for a, (p, r) in I.items()}
v, qh, qi = boat("fish", "return"); near(v, [4, 3]); near(qh["sail"], 1.5); near(qi["fish"], 7.75)
v, qh, qi = boat("fish", "fish"); near(v, [4, 28 / 3]); near(qh["sail"], 14 / 3)
v, qh, qi = boat("sail", "fish"); near(v, [4.8, 9.6]); near(qh["fish"], 4.4); near(qi["return"], 3.4)
# practice 2
def two(V):
    a, b = V
    return [0 + .8 * a, 3 + .8 * b], [1 + .8 * a, 2 + .4 * a + .4 * b]
near(two((10, -2)), [[8, 1.4], [9, 5.2]]); near(two((4, 1)), [[3.2, 3.8], [4.2, 4]])
# practice 3
near([.2 * .3 / 1.6, 1.6 * .3 / .2, 8 * .05, 4 * .07], [.0375, 2.4, .4, .28], 1e-9)
# practice 4, the printed program and its repair, both orders
def relay(order, repaired):
    V, sweeps = [0.0] * 5, 0
    while True:
        new_V, change, sweeps = [0.0] * 5, 0.0, sweeps + 1
        for s in range(5):
            k = order[s]                                   # stations from here to the delivery
            new_V[s] = 16.0 if k == 0 else .5 * V[order.index(k - 1)]
            now = abs(new_V[s] - V[s])
            change = max(change, now) if repaired else now
        V = new_V
        if change < .001:
            return V, sweeps
near(relay([4, 3, 2, 1, 0], False)[0], [0, 0, 0, 8, 16]); assert relay([4, 3, 2, 1, 0], True) == ([1, 2, 4, 8, 16], 6)
assert relay([0, 1, 2, 3, 4], False) == ([16, 0, 0, 0, 0], 1)
# practice 5
V = 0.0
for _ in range(200): V = max(-2 + .75 * V, -7)
near(V, -7); near(-2 / .25, -8)
V = 0.0
for _ in range(20): V = max(-1 + V, -5)
near(V, -5)
def shuttle(V, n):
    out = [V]
    for _ in range(n): V = (2 + V[1], max(-2 + V[0], 1)); out.append(V)
    return out
assert shuttle((0, 0), 4) == [(0, 0), (2, 1), (3, 1), (3, 1), (3, 1)]
assert shuttle((10, 10), 4) == [(10, 10), (12, 8), (10, 10), (12, 8), (10, 10)]
# practice 6
near([4000 * .06, 12 * .26, 60 * .2, 900 * .75, 5 * (500**3 / 3e6 + .75), 1e12 / 3e6, 500**3 / 3e6 / .75, 895 / 5], [240, 3.12, 12, 675, 212.1, 333333.3, 55.6, 179], .05)
# practice 7, own code
def machine(price):
    earn, P = [9, 8, 6, 3, 0, -6], np.zeros((6, 6))
    for s in range(6):
        for step, p in ((0, .6), (1, .3), (2, .1)): P[s, min(5, s + step)] += p
    V = np.zeros(6)
    for _ in range(3000): V = np.maximum(earn + .95 * P @ V, -price + .95 * V[0])
    return V, (-price + .95 * V[0] > earn + .95 * P @ V + 1e-9).tolist()
V, a = machine(14); near(V, [105.20, 97.18, 89.90, 85.94, 85.94, 85.94]); assert a == [False] * 3 + [True] * 3
V, a = machine(30); near(V, [71.91, 60.43, 49.49, 40.84, 38.32, 38.32]); assert a == [False] * 4 + [True] * 2
# practice 8 on random worlds
rng = np.random.default_rng(5)
for _ in range(200):
    P, r = rng.dirichlet(np.ones(5) * .3, (5, 3)), rng.normal(size=(5, 3))
    one, two_ = rng.integers(3, size=(2, 5)); s = np.arange(5)
    v1, v2 = value(P[s, one], r[s, one], .9), value(P[s, two_], r[s, two_], .9)
    mix = np.where(v1 >= v2, one, two_); v = value(P[s, mix], r[s, mix], .9)
    count += 1; assert (v >= np.maximum(v1, v2) - 1e-9).all()

# numbers of section 8, straight from the raw files
A = [r for f in glob.glob(CODE + "work-*.json") for r in json.load(open(f))]
R = {(r["world"], r["leak"], r["gamma"], r["seed"], r["between"]): r for r in A if r["rule"] == "span"}
cells = sorted({k[:4] for k in R}); assert len(cells) == 160
work = lambda r: r["sweep_work"] + r["solve_work"]
assert all(R[c + (None,)]["improvements"] < R[c + (0,)]["improvements"] for c in cells)
for c in cells:
    least = min((0, 5, 20, None), key=lambda b: work(R[c + (b,)]))
    assert (least is None) == (c[0] == "tank"), c
    if c[0] == "random": assert work(R[c + (None,)]) > 3 * max(work(R[c + (b,)]) for b in (0, 5, 20))
seconds = lambda c, b: np.median(R[c + (b,)]["seconds"])
for g in (.9, .99, .999, .9999):
    n = sum(min(seconds(c, 5), seconds(c, 20)) < seconds(c, None) for c in cells if c[:3] == ("tank", .3, g)); assert n in (9, 10), n
slow = [c for c in cells if c[:3] == ("random", .0005, .9999)]
near(np.median([work(R[c + (None,)]) for c in slow]) / np.median([work(R[c + (0,)]) for c in slow]), 4.6, .05)
assert all(seconds(c, None) < seconds(c, 0) for c in slow)
near(max(r["loss"] for r in A), .0002, .00005)
for rule, n in (("span", 23), ("largest", 12138)):
    near(np.median([r["improvements"] for r in A if (r["world"], r["leak"], r["gamma"], r["rule"], r["between"]) == ("random", .3, .999, rule, 0)]), n, .5)
solves = lambda w: [np.median([R[c + (None,)]["solves"] for c in cells if c[:3] == (w, l, g)]) for l in (.0005, .3) for g in (.9, .99, .999, .9999)]
assert (min(solves("tank")), max(solves("tank"))) == (1, 21) and set(solves("random")) == {4, 5}

# the outputs on disk are what the programs print, and the page shows them
for f in ("trace_policy", "trace_values", "cash_or_contract", "one_state", "check_bounds", "any_order", "price_of_a_solve", "machine", "report_work"):
    got = subprocess.run([sys.executable, "-B", f + ".py"], cwd=CODE, capture_output=True, text=True, encoding="utf8", check=True).stdout
    kept = open(CODE + f + ".py.stdout.txt", encoding="utf8").read(); count += 1
    assert got.split() == kept.split(), f
    if f not in ("one_state", "report_work"): says(kept.rstrip("\n").replace("\\", "\\\\").replace("`", "\\`"))
says(open(CODE + "traps.py.stdout.txt", encoding="utf8").read().rstrip("\n"))
print(count, "checks passed")
