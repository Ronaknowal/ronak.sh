"""Practice 7: a machine wears out. In which conditions is a new one worth its price?"""
import numpy as np
from solvers import policy_iteration, value_iteration

EARNS = [9, 8, 6, 3, 0, -6]                      # per week, condition 0 (new) to 5 (broken)
N, gamma = len(EARNS), 0.95


def workshop(price):
    P, r = np.zeros((N, 2, N)), np.zeros((N, 2))
    for c in range(N):
        for worse, chance in ((0, 0.6), (1, 0.3), (2, 0.1)):
            P[c, 0, min(c + worse, N - 1)] += chance
        r[c] = EARNS[c], -price                  # action 0 keeps, action 1 replaces
        P[c, 1, 0] = 1.0                         # the new machine starts next week
    return P, r


for price in (14, 30):
    P, r = workshop(price)
    pi, v, history = policy_iteration(np.zeros(N, int), P, r, gamma)
    other, V, sweeps = value_iteration(P, r, gamma, tol=0.001)
    assert (pi == other).all()
    print(f"price {price}: " + " ".join("replace" if a else "keep" for a in pi))
    print("  values", " ".join(f"{x:.2f}" for x in v))
    print(f"  policy iteration: {len(history)} evaluations; value iteration: {sweeps} sweeps, same policy")
