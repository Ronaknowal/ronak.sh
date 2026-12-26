"""python -B check_practice.py : the paper answers of the practice, recomputed."""
import numpy as np
from math import sqrt
from scipy.stats import binom
b = lambda s: np.array([c == "x" for c in s], float)
A, B = np.stack([b("xxxxx"), b("x----")]), np.stack([b("xx---"), b("--xx-")])
for q in (b("xx--x"), b("-x---")): print("1", [((q - g.mean(0))**2).sum() for g in (A, B)], [((q - g)**2).sum(1).min() for g in (A, B)])
print("2", 0.8**9, (1 + 0.8**9) / 2, 0.9**9)
cost = {q: round((.005 + .045 / q) * (20 + 5 * q), 3) for q in (1, 3, 5, 15, 30)}; n = int(6000 / 45)
print("3", cost, n, .005 + .045 / 5, 1.96 * sqrt(.014 / n), sqrt(.045 * 20 / (.005 * 5)))
print("5", .8 * sqrt(2), .9 - .8 * sqrt(2), .9 + .8 * sqrt(2), 1 - (.9 / .8)**2 / 2)
c = binom(75, .2); print("guess", c.ppf(.025), c.ppf(.975), c.ppf(.025) / 75, c.ppf(.975) / 75, "u", np.mean(np.array([.9, .6, .3])**4), .6**4)
v = lambda K, d=30, D=4: 4 * D * D * (1 + 1 / K) + 8 * d / K + 4 * d / K**2; print("shots", v(1), v(2), v(5), 4 * 16)
