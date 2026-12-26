"""The hand cases of the lesson, and the count of all ways to choose seen squares in a 4 x 4 grid.
python -B hand.py     (a second; prints hand.stdout.txt)"""
import itertools, math
import numpy as np
from festival import hang_together

clear, build = np.array([3, 5, 8]), np.array([2, 4, 7])        # monologue, ghost play, musical; farce, court play, circus
for name, grid in (("one crew (clear + build)", clear[:, None] + build), ("two crews (the longer job)", np.maximum(clear[:, None], build))):
    print(name)
    print(grid)
    print("  musical then circus: truth %d; corner through monologue and farce %d; corner through ghost play and court play %d; average of the four seen squares that share a piece %.1f"
          % (grid[2, 2], grid[2, 0] + grid[0, 2] - grid[0, 0], grid[2, 1] + grid[1, 2] - grid[1, 1], np.mean([grid[2, 0], grid[2, 1], grid[0, 2], grid[1, 2]])))
    print("  check on seen squares only: %d + %d = %d against %d + %d = %d" % (grid[0, 0], grid[1, 1], grid[0, 0] + grid[1, 1], grid[0, 1], grid[1, 0], grid[0, 1] + grid[1, 0]))


def least_squares(grid, seen):
    x = np.array([[i == r for r in range(3)] + [j == c for c in range(3)] for i in range(3) for j in range(3)], float)
    s = seen.ravel()
    return (x @ np.linalg.lstsq(x[s], grid.ravel()[s], rcond=None)[0]).reshape(3, 3)


grid = (clear[:, None] + build).astype(float)
grid[1, 2] = 8                                                  # ghost play then circus: the curtain stays up, 8 instead of 12
seen = np.ones((3, 3), bool)
seen[2, 2] = False
print("one crew, ghost play then circus takes 8 instead of 12")
print("  best sum through all eight seen squares says %.1f for musical then circus" % least_squares(grid, seen)[2, 2])
seen[1, 2] = False
print("  with the odd square set aside it says %.1f" % least_squares(grid, seen)[2, 2])
print("  corner through monologue and farce %d; corner through ghost play and farce %d" % (grid[2, 0] + grid[0, 2] - grid[0, 0], grid[2, 0] + grid[1, 2] - grid[1, 0]))

masks = ((np.arange(65536)[:, None] >> np.arange(16)) & 1).reshape(-1, 4, 4).astype(bool)
seen_count = masks.sum((1, 2))
fixed = np.concatenate([hang_together(masks[i:i + 8192]) for i in range(0, 65536, 8192)])
print("4 x 4 grid, every way to choose the seen squares")
print("seen  ways  ways that fix every square  share  share of unseen squares fixed")
for k in range(5, 14):
    pick = seen_count == k
    every = fixed[pick].all((1, 2))
    print("%4d %5d %27d  %.3f  %.3f" % (k, pick.sum(), every.sum(), every.mean(), fixed[pick][~masks[pick]].mean()))
print("trees that join 4 rows and 4 columns: 4^3 x 4^3 = %d of %d ways to choose 7" % (4 ** 3 * 4 ** 3, math.comb(16, 7)))

a, b, c, d = np.array([2, 6, 3]), np.array([5, 1, 4]), np.array([1, 2, 6]), np.array([4, 5, 1])
print("shelf by hand: A+C", a + c, " A+D", a + d, " B+C", b + c, " B+D", b + d)
print("  A+D from the three other pairs: (A+C) + (B+D) - (B+C) =", (a + c) + (b + d) - (b + c))
