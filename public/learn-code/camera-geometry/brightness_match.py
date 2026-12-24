"""Practice 7: a matching cost that survives a change of brightness and contrast between the cameras."""
import numpy as np
from match_strip import COLUMNS, FAR, NEAR, OBJECT, ROWS, SHIFTS, costs, strips

def level(patch):
    """Take away the patch's mean and divide by its spread."""
    patch = patch - patch.mean()
    return patch / (np.sqrt((patch ** 2).mean()) + 1e-6)

def levelled_costs(left, right, u, window):
    h, v = window // 2, ROWS // 2
    result = np.full(SHIFTS, np.inf)
    for d in range(SHIFTS):
        if u - h - d >= 0 and u + h < COLUMNS:
            a = left[v - h:v + h + 1, u - h:u + h + 1]
            b = right[v - h:v + h + 1, u - d - h:u - d + h + 1]
            result[d] = np.abs(level(a) - level(b)).mean()
    return result

u = np.arange(30, 115)
u = u[(u < OBJECT[0] - (NEAR - FAR)) | (u >= OBJECT[0])]       # leave out columns hidden from the right camera
print("share of columns wrong by more than 1 px, textured strips, mean of 10 noise and texture draws")
print(f"{'window':>6s} | {'plain cost':>10s} {'plain, changed':>15s} | {'levelled':>8s} {'levelled, changed':>18s}")
for window in (3, 5, 9):
    rows = []
    for seed in range(10):
        left, right, true = strips("textured", seed)
        changed = 0.5 * right + 110                           # the right camera is set differently
        rows.append([np.mean([abs(np.argmin(cost(left, r, i, window)) - true[i]) > 1 for i in u])
                     for cost in (costs, levelled_costs) for r in (right, changed)])
    a, b, c, d = np.mean(rows, 0)
    print(f"{window:6d} | {a:10.2f} {b:15.2f} | {c:8.2f} {d:18.2f}")
