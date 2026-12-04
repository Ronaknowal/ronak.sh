"""Recompute every changed practice answer and check that no practice setup or
answer can be reached on the page.

Run: python -B practice-check.py [page-text.txt]
The optional page text is the rendered lesson text (body, captions, drawing
labels and every lab state collected by the browser sweep). Without it, only
the arithmetic and the lab-domain checks run.
"""
import itertools
import json
import sys

import numpy as np

results = {}

def soft(z, t):
    return float(np.sign(z) * max(abs(z) - t, 0.0))

# Practice 1: data term (w + 5.4)^2 / 2, lambda 1.2.
z, lam = -5.4, 1.2
p1 = {"ridge": z / (1 + lam), "lasso": soft(z, lam), "elastic": soft(z, lam * .5) / (1 + lam * .5)}
assert abs(p1["ridge"] + 2.454545454545) < 1e-9 and p1["lasso"] == -4.2 and abs(p1["elastic"] + 3) < 1e-12
results["p1"] = p1

# Practice 2: four shops, orthogonal +/-1 design, lasso lambda 1.6, then +4 on every target.
X = np.array([[1, 1], [1, -1], [-1, 1], [-1, -1]], float)
y = np.array([6.5, 2.5, 3.5, -0.5])
def lasso_cd(X, y, lam, sweeps=10000):
    mx, my = X.mean(0), y.mean()
    Z, t = X - mx, y - my
    n = len(y); w = np.zeros(X.shape[1]); r = t.copy()
    for _ in range(sweeps):
        old = w.copy()
        for j in range(len(w)):
            partial = r + Z[:, j] * w[j]
            a = Z[:, j] @ Z[:, j] / n
            w[j] = soft(Z[:, j] @ partial / n, lam) / a
            r = partial - Z[:, j] * w[j]
        if np.max(np.abs(w - old)) < 1e-14:
            break
    return w, my - mx @ w
w2, b2 = lasso_cd(X, y, 1.6)
w2s, b2s = lasso_cd(X, y + 4, 1.6)
assert np.allclose(w2, [0, .4]) and abs(b2 - 3) < 1e-12 and np.allclose(w2s, w2) and abs(b2s - 7) < 1e-12
results["p2"] = {"slopes": w2.tolist(), "intercept": b2, "shifted_intercept": b2s}

# Practice 4: three identical thermometers, rows x = -2 and 2, targets -5 and 5, lasso lambda 1.
xs, ys, lam = np.array([-2., 2.]), np.array([-5., 5.]), 1.0
def objective(w):
    pred = xs * sum(w)
    return ((ys - pred) ** 2).sum() / (2 * len(ys)) + lam * np.abs(w).sum()
s_grid = np.linspace(0, 3, 300001)
s_best = s_grid[np.argmin([objective([s, 0, 0]) for s in s_grid[::100]]) * 100]
assert abs(s_best - 2.25) < 1e-3
assert abs(objective([2.25, 0, 0]) - objective([.75, .75, .75])) < 1e-12
results["p4"] = {"sum": 2.25, "objective": objective([2.25, 0, 0])}

# Practice 5: three inputs, q = 0.6.
x, w, target, q = [1, 2, -1], [1.5, 0, 2], .5, .6
ep = el = 0.0
for mask in itertools.product([0, 1], repeat=3):
    p = np.prod([q if m else 1 - q for m in mask])
    pred = sum(a * b * m / q for a, b, m in zip(x, w, mask))
    ep += p * pred; el += p * (target - pred) ** 2 / 2
clean = sum(a * b for a, b in zip(x, w)); cl = (target - clean) ** 2 / 2
assert abs(ep - clean) < 1e-12 and abs(clean + .5) < 1e-12 and abs(cl - .5) < 1e-12
assert abs(el - 31 / 12) < 1e-12 and abs(el - cl - 25 / 12) < 1e-12
results["p5"] = {"clean": clean, "expected": ep, "clean_loss": cl, "expected_loss": el}

# Practice 7: (ab - 2)^2 / 2 + 0.3 (a^2 + b^2).
lam = .3
p = max(2 - 2 * lam, 0); m = p ** .5
p7 = {"product": p, "magnitude": m, "data": .5 * (p - 2) ** 2, "penalty": lam * 2 * p}
p7["total"] = p7["data"] + p7["penalty"]
grid = np.linspace(0, 2, 2001)
A, B = np.meshgrid(grid, grid)
F = .5 * (A * B - 2) ** 2 + lam * (A ** 2 + B ** 2)
assert abs(F.min() - p7["total"]) < 1e-5 and abs(p7["total"] - 1.02) < 1e-12 and abs(lam * 4 - 1.2) < 1e-12
results["p7"] = p7

# Practice 10: three neighbouring temperatures, lambda 1, unaveraged objective.
L = np.array([[-1, 1, 0], [0, -1, 1]], float)
y10 = np.array([10., 12., 10.])
diff = np.linalg.solve(np.eye(3) + L.T @ L, y10)
ident = y10 / 2
assert np.allclose(diff, [10.5, 11, 10.5]) and np.allclose(ident, [5, 6, 5])
results["p10"] = {"difference": diff.tolist(), "identity": ident.tolist()}

# Lab domains: no practice setup can be entered in a lab.
labs = {
    "threshold z range": [-4, 4],
    "coordinate rows": ["3.4, 2.6, -2.6, -3.4 orthogonal", "13.4, 11, 9, 6.6 correlated"],
    "dropout": "x = (2, 1), w = (1, -1), y = 1, two inputs; q from 0.05 to 1",
}
assert not (labs["threshold z range"][0] <= -5.4 <= labs["threshold z range"][1]), "practice 1 z reachable"
results["lab_domains"] = labs

hits = {}
if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding="utf-8").read()
    marker = "10. Practice: change the problem"
    assert marker in text, "practice heading not found"
    # Split at the section heading itself, not the table of contents entry,
    # which omits the number. Everything before it is body, captions, drawing
    # labels and any lab states appended after the practice section are added back.
    head, _, rest = text.partition(marker)
    labs = rest.split("=== LAB STATES ===", 1)[1] if "=== LAB STATES ===" in rest else ""
    svg = rest.split("=== SVG TEXT ===", 1)[1] if "=== SVG TEXT ===" in rest else ""
    body = head + svg + labs
    probes = {
        "p1": ["5.4", "−2.454545", "−4.2", "−3 exactly"],
        "p2": ["6.5", "1.6", "(0, 0.4)"],
        "p4": ["2.25", "0.75, 0.75"],
        "p5": ["31/12", "25/12", "2.583333", "2.083333", "(1, 2, −1)", "q = 0.6"],
        "p6": ["44 terms", "3.10", "3.12"],
        "p7": ["1.183216", "1.02", "(ab − 2)", "√1.4", "1.4"],
        "p10": ["10.5", "(10, 12, 10)", "(5, 6, 5)"],
        "removed": ["Practice 5:", "3, 5, 3", "3.5, 4, 3.5", "1.5, 2.5, 1.5", "−21/13", "0.894427", "1.615385"],
    }
    for key, items in probes.items():
        found = [item for item in items if item in body]
        if found:
            hits[key] = found
    results["body_hits"] = hits
print(json.dumps(results, indent=1, default=float))
