"""Find matches along one row by comparing small windows, on a strip whose answer is known.

A near object (shift 16 px) stands in front of a far background (shift 6 px).
Run with --save to write the strips for the page.
"""
import json
import sys
import numpy as np

ROWS, COLUMNS, SHIFTS = 9, 120, 24
FAR, NEAR = 6, 16                    # true shifts
OBJECT = (50, 80)                    # columns of the object in the left strip

def strips(background, seed=5):
    """Left and right strip with separate noise, and the true shift of every left column."""
    rng = np.random.default_rng(seed)
    wide = {"textured": rng.integers(30, 226, (ROWS, COLUMNS + 60)).astype(float),
            "plain": np.full((ROWS, COLUMNS + 60), 128.0),
            "striped": np.tile(np.where(np.arange(COLUMNS + 60) % 8 < 4, 208.0, 48.0), (ROWS, 1))}[background]
    thing = rng.integers(30, 226, (ROWS, OBJECT[1] - OBJECT[0])).astype(float)
    left, right = wide[:, 20:20 + COLUMNS].copy(), wide[:, 20 + FAR:20 + FAR + COLUMNS].copy()
    left[:, OBJECT[0]:OBJECT[1]] = thing
    right[:, OBJECT[0] - NEAR:OBJECT[1] - NEAR] = thing
    true = np.where((np.arange(COLUMNS) >= OBJECT[0]) & (np.arange(COLUMNS) < OBJECT[1]), NEAR, FAR)
    noisy = [np.clip(np.rint(s + rng.normal(0, 6, s.shape)), 0, 255).astype(int) for s in (left, right)]
    return *noisy, true

def costs(left, right, u, window):
    """Mean absolute grey difference for every shift d, middle row, square window."""
    h, v = window // 2, ROWS // 2
    result = np.full(SHIFTS, np.inf)
    for d in range(SHIFTS):
        if u - h - d >= 0 and u + h < COLUMNS:
            a = left[v - h:v + h + 1, u - h:u + h + 1]
            b = right[v - h:v + h + 1, u - d - h:u - d + h + 1]
            result[d] = np.abs(a - b).mean()
    return result

def refine(c):
    """Lowest point of the parabola through the best cost and its two neighbours."""
    d = int(np.argmin(c))
    if 0 < d < len(c) - 1 and np.isfinite(c[d - 1:d + 2]).all():
        below, here, above = c[d - 1:d + 2]
        if below + above > 2 * here:
            return d + 0.5 * (below - above) / (below - 2 * here + above)
    return float(d)

if __name__ == "__main__":
    u = np.arange(30, 115)           # columns where every shift can be tried with every window
    hidden = (u >= OBJECT[0] - (NEAR - FAR)) & (u < OBJECT[0])     # covered by the object in the right strip
    inside = (u >= OBJECT[0]) & (u < OBJECT[1])
    print("share of columns whose best shift is wrong by more than 1 px")
    print(f"{'background':>11s} {'window':>6s} | {'background, seen by both':>24s} {'object':>7s} {'hidden':>7s}")
    for background in ("textured", "plain", "striped"):
        left, right, true = strips(background)
        for window in (1, 3, 5, 9):
            best = np.array([np.argmin(costs(left, right, i, window)) for i in u])
            wrong = np.abs(best - true[u]) > 1
            print(f"{background:>11s} {window:6d} | {wrong[~hidden & ~inside].mean():24.2f} {wrong[inside].mean():7.2f} {wrong[hidden].mean():7.2f}")
    left, right, _ = strips("striped")
    c = costs(left, right, 100, 5)
    print("\nstriped background, column 100, window 5: cost at shifts 6, 14, 22:", c[[6, 14, 22]].round(1), " at 10:", c[10].round(1))
    print("sub-pixel step for costs 9, 4, 6 at shifts 11, 12, 13:", round(refine(np.array([20.0] * 11 + [9, 4, 6, 20])), 3))
    if "--save" in sys.argv:
        data = {}
        for name in ("textured", "plain", "striped"):
            left, right, true = strips(name)
            data[name] = {"left": left.ravel().tolist(), "right": right.ravel().tolist()}
        json.dump(data, open("strips.json", "w"), separators=(",", ":"))
