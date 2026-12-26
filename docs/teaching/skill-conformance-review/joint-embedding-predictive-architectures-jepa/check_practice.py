"""python -B check_practice.py : every number in the practice solutions. NumPy."""
import numpy as np
a = np.array([1, -1.0]); p = np.array([0.8, 0.2]); m = (a * p).sum(); print("1:", round(m, 3), round(((a - m) ** 2 * p).sum(), 3))
def share(hidden):
    seen = ~hidden; blind = 0
    for r in range(0, 6, 2):
        for c in range(0, 6, 2):
            if not seen[r:r + 2, c:c + 2].any(): blind += hidden[r:r + 2, c:c + 2].sum()
    return blind, hidden.sum()
g = np.zeros((6, 6), bool); a = g.copy(); a[:4, :4] = 1; b = g.copy(); b[1:5, 1:5] = 1; r, c = np.mgrid[:6, :6]
print("2:", *[f"{x} of {y}" for x, y in map(share, (a, b, (r + c) % 2 == 0))])
n = (224 // 14) ** 2; k = round(n * 0.2); print("5:", n, k, 6 * k, "shared", k / 2, "different", 6 * k - k / 2, "four blocks leave", round(1 - 4 * k / n, 3))
