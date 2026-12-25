"""Compare every saved lab state with the shipped Python programs.

Usage: python -B check_labs.py states.json
states.json lists {lab, state, text, label, marks}, read from the page in a browser.
"""
import json
import re
import sys
from itertools import product
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "public/learn-code/mdp"))
from courier_grid import CELLS, LIVE, build
from hours_left import P as B, r as rb, work_backwards
from value_of_a_policy import BOTTOM_ROUTE, always, value_of

states = json.load(open(sys.argv[1], encoding="utf-8"))
NUMBER = re.compile(r"[−-]?\d+(?:\.\d+)?")
numbers = lambda text: [float(x.replace("−", "-")) for x in NUMBER.findall(text)]
close = lambda a, b, d=2: abs(a - b) <= 0.5 * 10 ** -d + 1e-9
counts, bad = {}, []


def test(ok, item, why):
    if not ok:
        bad.append((item["lab"], item["state"], why, item["text"][:200]))


def best(P, r, gamma):
    """Policy improvement by exact solves; the page uses repeated backups instead."""
    moves = np.zeros(LIVE, int)
    while True:
        v = np.zeros(LIVE + 2)
        v[:LIVE] = np.linalg.solve(np.eye(LIVE) - gamma * P[np.arange(LIVE), moves][:, :LIVE], r[np.arange(LIVE), moves])
        q = r[:LIVE] + gamma * P[:LIVE] @ v
        better = q.max(axis=1) > q[np.arange(LIVE), moves] + 1e-10
        if not better.any():
            return v, q
        moves = np.where(better, q.argmax(axis=1), moves)


for item in states:
    lab, state, text = item["lab"], item["state"], item["text"].replace("\u00a0", " ")
    counts[lab] = counts.get(lab, 0) + 1
    if "hours" in lab:
        h, chance = state
        P = B.copy()
        P[1, 0] = chance, 1 - chance
        _, q, _, v = work_backwards(P, rb, h)[-1]
        shown = [float(x.replace("−", "-")) for x in re.findall(r"= ([−-]?[\d.]*\d)", text)]
        test(len(shown) == 4 and all(close(a, b) for a, b in zip(shown, q.ravel())), item, q.tolist())
        words = re.findall(r"Best: (a tie|easy|rush)", text)
        want = ["a tie" if abs(x - y) < 1e-9 else "easy" if x > y else "rush" for x, y in q]
        test(words == want, item, want)
    elif "fade" in lab:
        g = state[0]
        total = {}
        for name, a in (("rush", 1), ("easy", 0)):
            M, c = np.array([B[0, a], B[1, 0]]), np.array([rb[0, a], rb[1, 0]])
            total[name] = np.linalg.solve(np.eye(2) - g * M, c)[0]
        test(("Rushing" in text) == (total["rush"] > total["easy"]), item, total)
        n = numbers(text)
        test(close(n[0], abs(total["rush"] - total["easy"])) and close(n[1], max(total.values())) and close(n[2], min(total.values())), item, total)
        # The first five hours, by following the chain
        test(close(n[4], g ** 5, 3), item, g ** 5)
    elif "arrows" in lab:
        start, s, action = state
        pi = always(BOTTOM_ROUTE) if "bottom" in start else np.full((LIVE, 4), 0.25)
        before = value_of(pi, *build())[0]
        a = ["up", "down", "left", "right", "even chances"].index(action)
        same = np.allclose(pi[s], 0.25) if a == 4 else pi[s, a] == 1
        pi = pi.copy()
        pi[s] = 0.25 if a == 4 else np.eye(4)[a]
        after = value_of(pi, *build())[0]
        shown = [float(m.replace("−", "-")) for m in item["marks"] if re.fullmatch(r"[−-]?\d+\.\d\d", m)]
        test(len(shown) == 9 and all(close(x, y) for x, y in zip(shown, after)), item, after.round(3).tolist())
        moved = [CELLS[k] for k in range(LIVE) if abs(after[k] - before[k]) > 0.005]
        sum_line, said = text.split(" | ")
        if same:
            test("already had" in said and not moved, item, "same")
        elif moved:
            test(f"{len(moved)} of 9" in said and all(f"({r}, {c})" in said for r, c in moved), item, moved)
        else:
            test("no value changed" in said, item, "none")
        test(close(numbers(sum_line.split(" = ")[1])[0], after[s]), item, after[s])
    else:
        gamma, pay = state
        P, R = build(move_reward=pay)
        r = (P * R).sum(axis=2)
        v, q = best(P, r, gamma)
        moves = np.array([np.flatnonzero(row > row.max() - 1e-9)[0] for row in q])
        ties = any((row > row.max() - 1e-9).sum() > 1 for row in q)
        chain = np.eye(LIVE + 2)
        chain[:LIVE] = P[np.arange(LIVE), moves]
        far, steps = np.linalg.matrix_power(chain, 2 ** 20)[5], None
        if far[9] + far[10] > 0.999999:
            at, steps = np.eye(LIVE + 2)[5], 0.0
            for _ in range(4000):
                steps += at[:LIVE].sum()
                at = at @ chain
            n = numbers(text)
            test("never" not in text and close(n[0], 100 * far[10], 1) and close(n[1], steps), item, (far[10], steps))
        else:
            test("never delivers" in text and far[9] < 1e-9 and close(numbers(text)[0], v[5]), item, (far.round(3).tolist(), v[5]))
        test(("several best" in text) == ties, item, ("ties", ties))
print("states compared:", counts)
print("disagreements:", len(bad))
for line in bad[:20]:
    print(line)
