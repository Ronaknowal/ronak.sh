"""python -B check_practice.py : recomputes every practice answer."""
import os, sys
sys.dont_write_bytecode = True
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/ntm"))
from finding_holes import by_content, sharpen, shift
from one_slip import read, soft_write
np.set_printoptions(precision=4, suppress=True)
rack, shares, new = np.array([[1, 1, 0.0], [0, 0, 0]]), np.array([0.8, 0.2]), np.array([1, 0, 1.0])
for erase in ([1, 0, 1], [1, 1, 1], [0, 1, 0]):
    after = soft_write(rack, shares, np.array(erase, float), new)[1]
    print("1  erase", erase, "holes", after[0], after[1], "read with the same shares", read(after, shares), "read hole 0 only", after[0])
w = np.zeros(64); w[0] = 1
one = shift(w, .2, .6, .2); two = shift(one, .2, .6, .2); print("2  no sharpening", one.max(), two.max())
for gamma in (1.5, 2, 3):
    v = w
    for _ in range(40): v = sharpen(shift(v, .2, .6, .2), gamma)
    print("   gamma", gamma, "after 40", v.max())
v = w
for _ in range(40): v = shift(v, .2, .6, .2)
print("   without, after 40", v.max())
rows = np.array([[1, 0, 1, -1], [1, 0, -1, 1], [0, 1, 1, 1.0]]); s = by_content(rows[:, :2] + 1e-12, np.array([1, 0.0]), 20)
print("3  shares", s, "read", s @ rows[:, 2:])


def two_walks(slips, rack, on, gamma, erase):
    """Both heads start at hole 0 and walk; the reading head starts after the bell."""
    w, answers = np.eye(len(rack))[0], []
    for slip in slips:
        rack = rack * (1 - w[:, None] * erase) + w[:, None] * slip
        w = sharpen(shift(w, 0, 1 - on, on), gamma)
    w = np.eye(len(rack))[0]
    for _ in slips:
        answers.append(w @ rack)
        w = sharpen(shift(w, 0, 1 - on, on), gamma)
    return np.array(answers) > 0.5, rack


coin, clean = np.random.default_rng(1), np.zeros((64, 6))
tables, more, missing = {k: [] for k in ("A", "A, gamma 2", "B", "B, next night")}, 0, 0
for _ in range(1000):
    a, b = coin.integers(0, 2, (2, 40, 6))
    tables["A"].append((two_walks(a, clean, .98, 1, 1)[0] == a).all(1)); tables["A, gamma 2"].append((two_walks(a, clean, .98, 2, 1)[0] == a).all(1))
    out, used = two_walks(a, clean, 1, 1, 0); tables["B"].append((out == a).all(1))
    out, _ = two_walks(b, used, 1, 1, 0); tables["B, next night"].append((out == b).all(1)); more += (out > b).sum(); missing += (out < b).sum()
for name, t in tables.items(): print("4 ", name, np.array(t).reshape(1000, 4, 10).mean((0, 2)))
print("   ticks too many", more / 240000, "missing", missing, "| .75 ** 6 =", .75 ** 6)
print("5  best of ten when a run succeeds with chance .3:", 1 - .7 ** 10, "| three of three lower end", 3 / (3 + 1.959964 ** 2))


def reverse_machine(slips, holes=16, on=0.95, gamma=2.0):
    writing = np.eye(holes)[0]; reading = writing.copy(); rack = np.zeros((holes, slips.shape[1])); answers = []
    for slip in slips:
        rack = rack * (1 - writing[:, None]) + writing[:, None] * slip
        reading = writing.copy()
        writing = sharpen(shift(writing, 0, 1 - on, on), gamma)
    for _ in slips:
        answers.append(reading @ rack)
        reading = sharpen(shift(reading, on, 1 - on, 0), gamma)
    return np.array(answers)


rng = np.random.default_rng(0); slips = rng.integers(0, 2, (12, 6))
print("7  reversed, all ticks right:", bool(((reverse_machine(slips) > 0.5) == slips[::-1]).all()))
long = rng.integers(0, 2, (20, 6)); print("   20 slips in 16 holes: slips right", int(((reverse_machine(long) > 0.5) == long[::-1]).all(1).sum()))
print("   without sharpening, seeds 0 to 11:", [int(((reverse_machine(q, gamma=1.0) > 0.5) == q[::-1]).all(1).sum()) for q in (np.random.default_rng(k).integers(0, 2, (12, 6)) for k in range(12))])
print("   without sharpening, 12 slips right:", int(((reverse_machine(slips, gamma=1.0) > 0.5) == slips[::-1]).all(1).sum()))
