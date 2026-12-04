"""Recompute the answers to the rewritten practice tasks 1, 2, 3, 4 and 6."""
import itertools
import math

import numpy as np


def mi_bits(counts):
    counts = np.asarray(counts, dtype=float)
    joint = counts / counts.sum()
    px = joint.sum(axis=1, keepdims=True)
    py = joint.sum(axis=0, keepdims=True)
    mask = joint > 0
    mi = float((joint[mask] * np.log2(joint[mask] / (px @ py)[mask])).sum())
    hy = float(-(py[py > 0] * np.log2(py[py > 0])).sum())
    return hy, hy - mi, mi


# 1. A three-row count table
hy, hyx, mi = mi_bits([[5, 0], [2, 2], [0, 5]])
print("P1 H(Y)", round(hy, 6), "H(Y|X)", round(hyx, 6), "MI", round(mi, 6))

# 2. Three-input parity: information of each subset, and lookup accuracy with ties to 0
states = list(itertools.product([0, 1], repeat=3))
target = [a ^ b ^ c for a, b, c in states]
for size in range(4):
    for subset in itertools.combinations(range(3), size):
        groups = {}
        for state, y in zip(states, target):
            groups.setdefault(tuple(state[i] for i in subset), []).append(y)
        counts = [[g.count(0), g.count(1)] for g in groups.values()]
        _, _, info = mi_bits(counts)
        correct = sum(max(g.count(0), g.count(1)) if g.count(0) != g.count(1) else g.count(0) for g in groups.values())
        print("P2 subset", subset, "I", round(info + 0.0, 6), "lookup accuracy", correct / 8)

# 3. Three probe rows, average predictor, donors (1, 2, 0)
rows = np.array([[0, 0], [2, 2], [4, 4]], dtype=float)
y = np.array([0, 2, 4], dtype=float)
donor = [1, 2, 0]
f = lambda r: r.mean(axis=1)
base = np.mean((y - f(rows)) ** 2)
first = rows.copy(); first[:, 0] = rows[donor, 0]
both = rows[donor]
print("P3 base", base, "first", np.mean((y - f(first)) ** 2), f(first), "both", np.mean((y - f(both)) ** 2), f(both))

# 4. f = 2a + b + ab at (2, 1), reference (0, 0)
g = lambda a, b: 2 * a + b + a * b
v = {(): g(0, 0), ("A",): g(2, 0), ("B",): g(0, 1), ("A", "B"): g(2, 1)}
phi_a = ((v[("A",)] - v[()]) + (v[("A", "B")] - v[("B",)])) / 2
phi_b = ((v[("B",)] - v[()]) + (v[("A", "B")] - v[("A",)])) / 2
print("P4 v", list(v.values()), "phiA", phi_a, "phiB", phi_b)

# 6. Proline permutation decrease as rows of 38
print("P6 mean rows", round(0.189473684211 * 38, 4), "first ordering rows", round(0.131578947368 * 38, 4))
