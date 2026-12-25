"""python -B check_labs.py states.json : compares every saved lab readout with own Python code (no import of the lesson's JavaScript)."""
import json
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../..", "public/learn-code/value-iteration"))
import courier_grid as grid
from solvers import action_values, greedy

NUM = r"-?[\d,]*\.?\d+"
def numbers(text):
    return [float(x.replace(",", "")) for x in re.findall(NUM, text.replace("\u2212", "-"))]
def near(a, b, tol=0.00501):
    assert abs(a - b) <= tol, (a, b, st, txt)

MODEL = grid.build()
n0 = grid.LIVE
r = (MODEL[0] * MODEL[1]).sum(axis=2)[:n0]
P = MODEL[0][:n0, :, :n0]
ORDER = ["up", "down", "left", "right"]
seen = {}
def solve(pi, g=.9):
    s = np.arange(9)
    return np.linalg.solve(np.eye(9) - g * P[s, pi], r[s, pi])

state = None
for row in json.load(open(sys.argv[1], encoding="utf8")):
    lab, st, txt, marks = row["l"], row["st"], row["txt"], row["marks"]
    seen[lab] = seen.get(lab, 0) + 1
    if lab == "#vip-improve-lab":
        right = np.full(9, 3)
        if st[0] == "turn":
            pi = right.copy(); pi[st[1]] = [1, 2, 0][st[2] - 1]
        else:
            pi = np.full(9, ORDER.index(st[0].split()[1]))
            for _ in range(st[1]):
                q = action_values(solve(pi), P, r, .9)
                better = q.max(1) > q[np.arange(9), pi] + 1e-9
                pi = np.where(better, greedy(q), pi)
        v = solve(pi); q = action_values(v, P, r, .9)
        todo = [s for s in range(9) if q[s].max() > q[s, pi[s]] + 1e-9]
        shown = [numbers(m)[0] for m in marks if re.fullmatch(r"[-\u2212]?\d+\.\d\d", m)]
        assert len(shown) == 9, marks
        for a, b in zip(shown, v): near(a, b)
        near(numbers(txt)[0], v[grid.CELLS.index(grid.START)])
        m = re.search(r"moves in (\d)", txt); assert (int(m.group(1)) if m else 0) == len(todo), (st, txt, todo)
    elif lab == "#vip-jobs-lab":
        method, k, g = st; pay, on = np.array([5, 3, 1.2]), np.array([.2, .7, .95])
        V = [0.0]
        while len(V) < 2 or V[-1] - V[-2] >= .01: V.append((pay + g * on * V[-1]).max())
        rounds, now = [], int(np.argmax(pay))
        while True:
            w = pay[now] / (1 - g * on[now]); rounds.append(w); lines = pay + g * on * w
            if lines.max() <= w + 1e-9: break
            now = int(np.argmax(lines))
        a = numbers(txt)
        near(a[0], V[min(k, len(V) - 1)] if method == "value iteration" else rounds[min(k, len(rounds)) - 1]); near(a[1], rounds[-1])
        assert int(a[2]) == len(V) - 1 and int(a[4]) == len(rounds), (st, txt, len(V) - 1, len(rounds))
    else:
        world, g, i = st; small = [1, .5, .2, .1, .05, .02, .01, .005, .002, .001][i]
        if world == "cash or contract":          # states: offer, contract; actions: cash or stay, sign or stay
            Pw, rw = np.array([[[0, 0], [0, 1.]], [[0, 1.], [0, 1.]]]), np.array([[10, .11], [.11, .11]])
        else: Pw, rw = P, r
        n = len(rw); V = np.zeros(n); k = 0
        while True:
            q = rw + g * Pw @ V; new = q.max(1); d = new - V; k += 1
            pi = np.array([next(a for a in range(q.shape[1]) if q[s, a] >= new[s] - 1e-9) for s in range(n)]); V = new
            if abs(d).max() < small: break
        s = np.arange(n); vp = np.linalg.solve(np.eye(n) - g * Pw[s, pi], rw[s, pi])
        best = np.zeros(n)
        for _ in range(9000): best = (rw + g * Pw @ best).max(1)
        a = numbers(txt); f = g / (1 - g)
        for x, y in zip(a, [(best - vp).max(), 2 * f * abs(d).max(), f * (max(d.max(), 0) - min(d.min(), 0))]): near(x, y)
        assert numbers(marks[-1])[0] == k, (st, marks, k)
        if n == 2: assert ("contract" in txt.split(".")[0]) == (pi[0] == 1), (st, txt)
print(seen, "all equal")
