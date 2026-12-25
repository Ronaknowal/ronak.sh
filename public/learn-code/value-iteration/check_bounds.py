"""Do the two bounds hold, and how close does the true loss come? Random worlds, exact answers."""
import numpy as np
from solvers import action_values, greedy, loss, loss_bounds, policy_iteration

GAMMA, WORLDS, SWEEPS = 0.9, 400, 30


def random_world(rng, states=5, actions=3, next_states=2):
    P = np.zeros((states, actions, states))
    for s in range(states):
        for a in range(actions):
            P[s, a, rng.choice(states, next_states, replace=False)] = rng.dirichlet(np.ones(next_states))
    return P, rng.normal(size=(states, actions))


def losses(P, r, gamma, sweeps):
    """For every sweep: true loss of its policy, bound from the largest change, bound from the span."""
    V, rows = np.zeros(len(r)), []
    for _ in range(sweeps):
        Q = action_values(V, P, r, gamma)
        rows.append((loss(greedy(Q), P, r, gamma), *loss_bounds(Q.max(axis=1) - V, P, gamma)))
        V = Q.max(axis=1)
    return np.array(rows)


if __name__ == "__main__":
    broken, rises, shares = 0, 0, [0.0, 0.0]
    for seed in range(WORLDS):
        rows = losses(*random_world(np.random.default_rng(seed)), GAMMA, SWEEPS)
        true = rows[:, :1]
        broken += int((true > rows[:, 1:] + 1e-9).sum())
        real = true[:, 0] > 1e-9
        if real.any():
            shares = np.maximum(shares, (true / np.maximum(rows[:, 1:], 1e-12))[real].max(axis=0))
        rises += int((np.diff(rows[:, 0]) > 1e-9).sum())
    print(f"{WORLDS} worlds x {SWEEPS} sweeps = {WORLDS * SWEEPS:,} policies")
    print("losses above a bound:", broken)
    print(f"largest loss as a share of its bound: {shares[0]:.2f} (largest change), {shares[1]:.2f} (span)")
    print(f"the loss was larger than one sweep earlier: {rises} times")

    # Field and market, sure moves. Field: wait 0, or carry to the market 1. Market: sell and walk
    # back 6, or stay and sell little 2.
    P = np.zeros((2, 2, 2))
    P[:, 0, 0] = P[:, 1, 1] = 1                  # action 0 leads to the field, action 1 to the market
    r = np.array([[0.0, 1.0], [6.0, 2.0]])
    best, V = policy_iteration(np.zeros(2, int), P, r, GAMMA)[1], np.zeros(2)
    print(f"\nfield and market, best values {best[0]:.2f} and {best[1]:.2f}")
    for k in range(1, 5):
        Q = action_values(V, P, r, GAMMA)
        V, pi = Q.max(axis=1), greedy(Q)
        print(f"  sweep {k}: at the market, back {Q[1, 0]:5.2f} or stay {Q[1, 1]:5.2f};"
              f" error of the values {(best - V).max():5.2f}, loss of the policy {loss(pi, P, r, GAMMA):5.2f}")
