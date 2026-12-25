"""Take 10 now, or 0.11 every day for ever? Value iteration stopped by its last change."""
import numpy as np
from solvers import action_values, evaluate, greedy, loss, loss_bounds, value_iteration

gamma = 0.99
# State 0: the offer (action 0 takes the cash and ends, action 1 signs). State 1: under contract.
P = np.array([[[0, 0], [0, 1]], [[0, 1], [0, 1]]], dtype=float)
r = np.array([[10, 0.11], [0.11, 0.11]])
CHOICE = ("cash", "contract")

if __name__ == "__main__":
    print(f"true worth: cash {evaluate(np.array([0, 0]), P, r, gamma)[0]:.2f},"
          f" contract {evaluate(np.array([1, 0]), P, r, gamma)[0]:.2f}")
    print("sweep  change  contract worth so far  choice    true loss  bound: largest  bound: span")
    V, stopped = np.zeros(2), False
    for k in range(1, 1001):
        Q = action_values(V, P, r, gamma)
        change, V, pi = Q.max(axis=1) - V, Q.max(axis=1), greedy(Q)
        first = np.abs(change).max() < 0.02 and not stopped
        stopped = stopped or first
        if k in (1, 2, 100, 238, 239, 459) or first:
            largest, span = loss_bounds(change, P, gamma)
            print(f"{k:5d}  {np.abs(change).max():6.4f}  {V[1]:21.3f}  {CHOICE[pi[0]]:8s}  {loss(pi, P, r, gamma):9.2f}"
                  f"  {largest:14.2f}  {span:11.2f}" + ("   <- change below 0.02" if first else ""))
    for rule in ("largest", "span"):
        pi, _, k = value_iteration(P, r, gamma, tol=0.99, rule=rule)
        print(f"promise 'at most 0.99 lost', {rule:7s}: stops at sweep {k}, answer {CHOICE[pi[0]]}")
