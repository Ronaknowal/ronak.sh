"""Policy iteration, value iteration and the methods in between, for a known finite MDP.

P[s, a, s'] and r[s, a] cover the states where a choice is made. An ending is worth 0 and is
left out, so a row of P that can reach an ending adds up to less than 1.
"""
import numpy as np

TIE = 1e-9                                       # smaller differences are treated as rounding


def action_values(V, P, r, gamma):
    return r + gamma * P @ V                     # one number for every state and action


def greedy(Q):
    """In every state the first action that is best up to rounding."""
    return (Q >= Q.max(axis=1, keepdims=True) - TIE).argmax(axis=1)


def evaluate(pi, P, r, gamma):
    """v_pi: solve (I - gamma P_pi) v = r_pi."""
    s = np.arange(len(r))
    return np.linalg.solve(np.eye(len(r)) - gamma * P[s, pi], r[s, pi])


def policy_iteration(pi, P, r, gamma, margin=TIE, max_rounds=1000):
    """Evaluate, then change every action that another one beats by more than the margin."""
    s, history = np.arange(len(r)), []
    for _ in range(max_rounds):
        v = evaluate(pi, P, r, gamma)
        history.append((pi, v))
        Q = action_values(v, P, r, gamma)
        better = Q.max(axis=1) > Q[s, pi] + margin
        if not better.any():
            return pi, v, history
        pi = np.where(better, greedy(Q), pi)
    raise RuntimeError("no stable policy found")


def loss_bounds(change, P, gamma):
    """How much the policy of this sweep can lose: from the largest change, from the span."""
    if (P.sum(axis=2) < 1 - TIE).any():
        change = np.append(change, 0.0)          # an ending never changes, and it counts
    largest, span = np.abs(change).max(), change.max() - change.min()
    return 2 * gamma / (1 - gamma) * largest, gamma / (1 - gamma) * span


def value_iteration(P, r, gamma, tol, rule="span", between=0, max_sweeps=1_000_000):
    """Stop when the policy of the last improving sweep loses at most tol in any state.

    between = evaluation sweeps after each improving sweep; 0 is value iteration.
    """
    s, V = np.arange(len(r)), np.zeros(len(r))
    for k in range(1, max_sweeps + 1):
        Q = action_values(V, P, r, gamma)
        pi, new_V = greedy(Q), Q.max(axis=1)
        largest, span = loss_bounds(new_V - V, P, gamma)
        V = new_V
        if (span if rule == "span" else largest) <= tol:
            return pi, V, k
        for _ in range(between):
            V = action_values(V, P, r, gamma)[s, pi]
    raise RuntimeError("the promise was not reached")


def loss(pi, P, r, gamma):
    """Largest amount by which pi falls short of the best policy, solved exactly."""
    best = policy_iteration(pi, P, r, gamma)[1]
    return float((best - evaluate(pi, P, r, gamma)).max())
