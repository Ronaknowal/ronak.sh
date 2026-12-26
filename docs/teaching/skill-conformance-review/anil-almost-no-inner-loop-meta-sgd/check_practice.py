"""python -B check_practice.py : every number in the solutions, computed again"""
import numpy as np
def slopes(g, z, t, y): e = g * (t - z) - y; return e, e * (t - z), -e * g
e, sg, sz = slopes(1, 0, 5, 3); assert (e, sg, sz) == (2, 10, -2); assert 0 - 1 * sz == 2; g, z = 1 - .05 * sg, -.05 * sz; print("1:", g, z, g * (5 - z)); assert abs(g * (5 - z) - 2.45) < 1e-12
b = [10 * 64 + 64, 64 * 64 + 64, 64 * 3 + 3]; n = sum(b); print("2:", b, n, n + 1, n + 6, 2 * n, b[-1]); assert (n, n + 6, 2 * n, b[-1]) == (5059, 5065, 10118, 195)
for g, z in ((1.5, 1), (.5, -1)): y = g * (4 - z); e, sg, sz = slopes(1, 0, 4, y); print("3:", y, e, sz, "step", -z / sz)
A = np.array([[1, -1], [1, 0], [1, 1.]]); y = np.abs(A[:, 1]); w = np.linalg.lstsq(A, y, rcond=None)[0]; r = A @ w - y; print("5:", w, r, (r ** 2).mean()); assert abs((r ** 2).mean() - 2 / 9) < 1e-12
