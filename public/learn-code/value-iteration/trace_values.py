"""Value iteration on the courier grid: the change, the error, two bounds and the true loss."""
import numpy as np
from solvers import action_values, greedy, loss, loss_bounds, policy_iteration, value_iteration
from trace_policy import LIVE, P, RIGHT, gamma, r

if __name__ == "__main__":
    best = policy_iteration(RIGHT, P, r, gamma)[1]
    print("VALUE ITERATION from all zeros")
    print(" sweep  largest change  error of V  bound: largest  bound: span  true loss")
    V = np.zeros(LIVE)
    for k in range(1, 9):
        Q = action_values(V, P, r, gamma)
        change, V = Q.max(axis=1) - V, Q.max(axis=1)
        largest, span = loss_bounds(change, P, gamma)
        print(f" {k:5d}  {np.abs(change).max():14.3f}  {np.abs(V - best).max():10.3f}  {largest:14.1f}"
              f"  {span:11.1f}  {loss(greedy(Q), P, r, gamma):9.2f}")
    for tol in (1, 0.01):
        print(f" promise {tol}: {value_iteration(P, r, gamma, tol, 'largest')[2]} sweeps with the largest change,"
              f" {value_iteration(P, r, gamma, tol, 'span')[2]} with the span")

    q = np.sort(action_values(best, P, r, gamma), axis=1)
    print(f"\nsmallest gap between the best and the second action: {(q[:, -1] - q[:, -2]).min():.2f}")
