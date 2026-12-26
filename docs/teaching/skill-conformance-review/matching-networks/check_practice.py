"""python -B check_practice.py : recomputes the numbers of the practice tasks and of the hand examples of the page."""
import os
import sys
from math import e, exp, log

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/matching"))
from vote import average_rule, corrected, shares, squared_distance, vote


def solve(f, low, high):
    for _ in range(80):
        middle = (low + high) / 2
        low, high = (middle, high) if (f(middle) > 0) == (f(low) > 0) else (low, middle)
    return low


col = lambda *a: np.array(a, float)[:, None]
x, y, q = col(2, 9, 4, 5, 6), np.array([0, 0, 1, 1, 1]), col(3)
d = squared_distance(q, x)
print("1 distances", d[0], "sum", vote(-d, y, 2, 1).round(3), "mean", vote(-d, y, 2, 1, True).round(4), (lambda v: (v / v.sum()).round(3))(vote(-d, y, 2, 1, True)),
      "raw means", np.exp(-d[0, :2]).mean().round(4), np.exp(-d[0, 2:]).mean().round(4), "averages", -average_rule(q, x, y, 2)[0])
d, y = np.array([[4, 5, 5, 6, 7, 7, 3.]]), np.array([0] * 6 + [1])
gap = lambda t: vote(-d, y, 2, t)[0, 0] - .5
print("2 at 1", vote(-d, y, 2, 1).round(3), "at 2", vote(-d, y, 2, 2).round(3), "level at", round(solve(gap, 1, 2), 4),
      "A against 1:", [round(np.exp(-(d[0, :6] - 3) / t).sum(), 3) for t in (1, 2)], "per class", [vote(-d, y, 2, t, True).argmax() for t in (1, 2, 5, 100)])
c = e / (e + 9 / e)
print("3 ceiling", round(c, 4), "loss", round(-log(c), 4), "tau at most", round(2 / log(81), 4), "start", round(log(10), 2))
print("ceilings 5, 20:", [(round(e / (e + (n - 1) / e), 3), round(-log(e / (e + (n - 1) / e)), 3)) for n in (5, 20)], "at 0.1", 1 / (1 + 19 * exp(-20)))
for third in ([1, 6], [5, 14]):
    page = np.array([[4, 8], [7, 5], third], float); v = page.var(0, ddof=1); print("5 C at", third, "variances", v.round(3), "plain", ((page - 5) ** 2).sum(1), "weighted", ((page - 5) ** 2 @ v).round(1))
k, G, y = np.array([[.55] * 3 + [.7]]), np.array([[1, 1, 1, .2]] * 3 + [[.2, .2, .2, 1]]), np.array([0, 0, 0, 1])
direct = lambda k, G, y: (k @ np.linalg.solve(G + .1 * np.eye(len(y)), np.eye(2)[y] - .5) ).round(3)
print("copies, no class sizes: centred labels", direct(k, G, y), direct(k[:, 2:], G[2:, 2:], y[2:]), " with class sizes", corrected(k, G, y, 2, [.1])[0].round(3))
print("   labels 0 and 1", (k @ np.linalg.solve(G + .1 * np.eye(4), np.eye(2)[y])).round(3), (k[:, 2:] @ np.linalg.solve(G[2:, 2:] + .1 * np.eye(2), np.eye(2))).round(3))
album = np.array([[8, 10], [7, 9], [1, 6], [1, 8], [2, 9], [3, 8], [9, 10], [8, 11], [9, 12]], float); y = np.repeat([0, 1, 2], 3)
a = shares(-squared_distance(np.array([[2, 6.]]), album), 4)[0]; b = np.where(y == 0, a, 0); b /= b.sum(); print("slope a - b", (a - b).round(5), "lilac together", a[3:6].sum(), "album averages", album.reshape(3, 3, 2).mean(1).round(2))
