"""python -B check_practice.py : recomputes every number of the practice tasks."""
import numpy as np
from itertools import product

line = np.linspace(0, 40, 400001)
x = np.array([3, 4, 4, 5, 34.])
print("1: best for squares", line[((line[:, None] - x) ** 2).sum(1).argmin()], "for plain", line[abs(line[:, None] - x).sum(1).argmin()], "costs", abs(x - 10).sum(), abs(x - 4).sum())
c, q = np.array([[3, 0], [1, 4.]]), np.array([2, 1.])
print("2: w", 2 * c, "b", -(c ** 2).sum(1), "scores", 2 * c @ q - (c ** 2).sum(1), "distances", ((c - q) ** 2).sum(1), "at the middle", 2 * c @ c.mean(0) - (c ** 2).sum(1))
print("3:", 20 - 12 / 1, 15 - 12 / 6)
p = np.array([[.9, .1], [.3, .7]]); s = np.linspace(.001, .999, 99801); r = np.stack([s, 1 - s], 1)
kl = lambda a, b: (a * np.log(a / b)).sum(-1)
g = np.sqrt(p[0] * p[1]); print("4:", s[(kl(p[0], r) + kl(p[1], r)).argmin()], s[(kl(r, p[0]) + kl(r, p[1])).argmin()], "roots", g, g.sum(), g / g.sum())
e = np.eye(6) / 2 ** .5                                      # corners at distance 1 from each other
own, other = e[:3].mean(0), e[3:].mean(0)
pairs = np.mean([((e[i] - e[j]) ** 2).sum() for i, j in product(range(3), repeat=2)])
print("5: own", ((e[0] - own) ** 2).sum(), "other", ((e[0] - other) ** 2).sum(), "cost at the average", ((e[:3] - own) ** 2).sum(1).mean(), "half of the pairs", pairs / 2)
own, other = e[:2].mean(0), e[2:4].mean(0); print("   two forms:", ((e[0] - own) ** 2).sum(), ((e[0] - other) ** 2).sum())
w, m = np.array([2, 6.]), np.array([6, 2.]); print("6:", (m + 3 * w) / 4, (9 * m + 3 * w) / 12)
q, c = np.array([1, 3.]), np.array([[4, 0], [0, 8.]]); print("7:", ((q - c) ** 2).sum(1), ((q - c / 4) ** 2).sum(1))
print("five classes, scores 1 and -1:", np.exp(1) / (np.exp(1) + 4 * np.exp(-1)))
