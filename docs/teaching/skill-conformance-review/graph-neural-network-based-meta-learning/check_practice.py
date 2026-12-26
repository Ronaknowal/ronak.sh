"""python -B check_practice.py : recomputes the numbers of the practice tasks and of the hand examples of the page."""
from itertools import permutations
from math import exp

import numpy as np

known, loose = np.array([10., 20.]), np.array([12., 14, 16, 22, 24])
for x in (loose, loose[:3]):
    centre = known.copy()
    for step in range(5):
        gap = (x[:, None] - centre) ** 2
        name = gap.argmin(1)
        print("1", x, "averages", centre, "gaps of 16", gap[2], "names", "".join("AB"[n] for n in name))
        new = np.array([np.append(x[name == n], known[n]).mean() for n in (0, 1)])
        if (new == centre).all():
            break
        centre = new
gap = np.array([[4, 5], [1, 9]])
print("2 alone", gap.argmin(1), "one each", {p: int(gap[[0, 1], p].sum()) for p in permutations((0, 1))})
print("3", round(4 * exp(-3) / (4 * exp(-3) + exp(-2)), 3), round(exp(-3) / (exp(-3) + exp(-2)), 3))
q = np.array([3, 6, 7.5, 9.5])
print("4 average", q.mean(), "after", q - q.mean(), "border as they are", 5)
large, small = lambda m: (10 + m) * (9 + m), lambda m: m * 110
print("7", large(40), small(40), "large graph dearer from", next(m for m in range(2, 500) if large(m) > small(m)), "level at", large(90), small(90))
same, other = np.array([.5 * .8, .5 * .3]), np.array([.5 * .2, .5 * .7])
s, o = same / same.sum(), other / other.sum()
print("edges", same, s.round(3), other, o.round(3), (s / (s + o)).round(3))
