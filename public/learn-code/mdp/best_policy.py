"""Best values on the courier grid: try every policy, then use a linear program."""
from itertools import product
import numpy as np
from scipy.optimize import linprog
from courier_grid import ACTIONS, CELLS, LIVE, build

GAMMA = 0.9
P, R = build()
r = (P * R).sum(axis=2)

# 1. One linear solve for each way to put one arrow in each of the nine cells.
arrows = np.array(list(product(range(4), repeat=LIVE)))
cells = np.arange(LIVE)
values = np.empty((len(arrows), LIVE))
for i in range(0, len(arrows), 8192):
    block = arrows[i:i + 8192]
    A = np.eye(LIVE) - GAMMA * P[cells, block][:, :, :LIVE]
    values[i:i + 8192] = np.linalg.solve(A, r[cells, block][..., None])[..., 0]
v_star = values.max(axis=0)                       # the best value seen in each cell
winners = np.flatnonzero((values > v_star - 1e-9).all(axis=1))
print(f"{len(arrows):,} policies solved")
print(f"policies that are best in every cell at once: {len(winners)}")

# 2. The best values must satisfy v(s) = max over a of q(s, a).
v_all = np.append(v_star, [0.0, 0.0])             # both endings are worth 0
q_star = r[:LIVE] + GAMMA * P[:LIVE] @ v_all
print(f"largest gap in the optimality equation: {np.abs(q_star.max(axis=1) - v_star).max():.0e}")

# 3. The smallest v that is at least as large as every action's backup.
rows = (np.eye(LIVE)[:, None, :] - GAMMA * P[:LIVE, :, :LIVE]).reshape(-1, LIVE)
answer = linprog(np.ones(LIVE), A_ub=-rows, b_ub=-r[:LIVE].ravel(), bounds=(None, None))
print(f"largest gap to the linear program: {np.abs(answer.x - v_star).max():.0e}")

print("\ncell      up    down    left   right    best move")
for s, cell in enumerate(CELLS):
    numbers = "".join(f"{x:8.2f}" for x in q_star[s])
    print(f"{cell}{numbers[2:]}    {ACTIONS[arrows[winners[0]][s]]}")
