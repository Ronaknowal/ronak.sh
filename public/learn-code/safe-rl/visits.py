"""The best plan under a limit as a linear program over visits. Needs SciPy; mix.py gets the same answer without it."""
import numpy as np
from scipy.optimize import linprog
from crane import LIFTS, STEADY, table

NAMES = ("wait", "slow", "fast")


def plan(P, reward, cost, limit):
    """d[h-1, load, action] = expected number of times this action is taken here with h lifts left."""
    n = LIFTS * 6
    at = lambda h, load, a: h * 6 + load * 3 + a
    flow, start = np.zeros((LIFTS * 2, n)), np.zeros(LIFTS * 2)
    for h in range(LIFTS):
        for load in range(2):
            row = h * 2 + load
            for a in range(3):
                flow[row, at(h, load, a)] += 1                      # visits going out ...
                if h < LIFTS - 1:
                    for before in range(2):                         # ... minus visits coming in
                        flow[row, at(h + 1, before, a)] -= P[before, a, load]
    start[(LIFTS - 1) * 2 + STEADY] = 1
    answer = linprog(-np.tile(reward.ravel(), LIFTS), A_ub=[np.tile(cost.ravel(), LIFTS)], b_ub=[limit],
                     A_eq=flow, b_eq=start, bounds=(0, None), method="highs-ds")
    if answer.status:
        raise ValueError("no policy keeps this limit")
    return answer.x.reshape(LIFTS, 2, 3), -answer.fun, -answer.ineqlin.marginals[0]


if __name__ == "__main__":
    P, reward, cost = table()
    d, pallets, price = plan(P, reward, cost, 0.5)
    print(f"limit 0.5: {pallets:.3f} pallets, price {price:.3f}")
    print("lifts left   load      visits   policy")
    for h in reversed(range(LIFTS)):
        for load, name in enumerate(("steady", "swinging")):
            visits = d[h, load].sum()
            if visits > 1e-9:
                print(f"{h + 1:6d}       {name:9s} {visits:.3f}   " + ", ".join(f"{NAMES[a]} {d[h, load, a] / visits:.3f}" for a in range(3) if d[h, load, a] > 1e-9))
    for limit in (0.25, 1.0):
        _, pallets, price = plan(P, reward, cost, limit)
        print(f"limit {limit}: {pallets:.3f} pallets, price {price:.3f}")
