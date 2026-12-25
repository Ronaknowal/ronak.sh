"""How long does a robot wander before it meets the ring? Exact answers from linear equations."""
import numpy as np
from house import A, EVENING, FIRST_ROOM, NEXT, RING, S, START, TV_ROOM, best_values, distances

P = np.zeros((S, S))                       # chance of each next cell when every action is equally likely
for a in range(A):
    P[np.arange(S), NEXT[:, a]] += 1 / A

# Mean steps to the ring: h = 1 + P h for every cell but the ring.
other = np.arange(S) != RING
h = np.linalg.solve(np.eye(S - 1) - P[np.ix_(other, other)], np.ones(S - 1))
print(f"cells {S}, shortest way {distances()[START]} steps, best value at the start {best_values()[1][START]:.4f}")
print(f"wandering, never sent back: {h[START]:,.1f} steps on average")

# Now each evening is cut after 100 steps and the robot starts again.
P[RING] = 0
where, reached, mean_when_reached = np.eye(S)[START], 0.0, 0.0
seen = np.zeros(S)
for t in range(1, EVENING + 1):
    where = where @ P
    seen += where
    reached += where[RING]
    mean_when_reached += t * where[RING]
    where[RING] = 0
evenings = 1 / reached
steps = (mean_when_reached + (1 - reached) * EVENING) / reached
print(f"one evening of {EVENING} steps reaches the ring with chance {100 * reached:.4f}%")
print(f"so it takes {evenings:.1f} evenings, or {steps:,.0f} steps, on average")
print(f"of the steps of an evening, {100 * seen[FIRST_ROOM].sum() / seen.sum():.1f}% are spent in the first room, "
      f"{100 * seen[TV_ROOM].sum() / seen.sum():.1f}% in the room below it")
