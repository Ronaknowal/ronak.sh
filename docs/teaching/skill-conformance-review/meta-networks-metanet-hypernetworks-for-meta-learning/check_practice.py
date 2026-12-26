"""python -B check_practice.py : works out every answer and every hint of the practice section."""
import numpy as np
r, x = np.array([2, 2, 4, 4.]), np.array([10, 20, 10, 20.])
A = np.stack([r, x, np.ones(4)], 1); fit = A @ np.linalg.lstsq(A, r * x, rcond=None)[0]
print("1 answers", fit.round(6), "misses", (fit - r * x).round(6))
tables, shifts = 4 * 20 + 20 * 20 + 20 * 2, 42
thin = (4 + 20) + (20 + 20) + (20 + 2)
print("2 outputs", tables + shifts, 2 * 40, thin + shifts, "weights", [n * 17 for n in (tables + shifts, 80, thin + shifts)])
print("3 mean square", 2 * (64 * .5) ** 2, "divide by", 64 * .5, "root", round((64 * .5) ** .5, 2))
print("3 after the repair", 2 * (64 * .5 / 32) ** 2, "variance", 2 * .5 / 32, "= 2/64", 2 / 64)
print("4 equal at", 50000 / (6000 - 1000), "own day", 50000 + 1000)
print("7 weights", 5 * 7 + 2 * 7 + 2 * 5 * 7, "+", 7)
g = np.random.default_rng(0)                      # practice 6: fit rate and fee from one day's amounts
a = g.uniform(1, 100, 1000); y = 1.7 * a - 3
print("6 rate and fee from one day", np.linalg.lstsq(np.stack([a, np.ones(1000)], 1), y, rcond=None)[0].round(6))
