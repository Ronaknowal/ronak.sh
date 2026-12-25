"""Two traps: no discount, and ties that rounding decides."""
import numpy as np
from courier_grid import ACTIONS, LIVE, build
from solvers import action_values, evaluate, policy_iteration

START = 5                                        # the cell (2, 0)


def ends_surely(pi, P):
    """Proper: from every state some chance of an ending within as many steps as there are states."""
    chain = P[np.arange(len(P)), pi]
    return (np.linalg.matrix_power(chain, len(P)).sum(axis=1) < 1 - 1e-12).all()


def naive_policy_iteration(pi, P, r, gamma, rounds):
    """Stops only when argmax returns the same policy twice. Do not use this."""
    for k in range(1, rounds + 1):
        new = action_values(evaluate(pi, P, r, gamma), P, r, gamma).argmax(axis=1)
        if (new == pi).all():
            return k
        pi = new
    return None


if __name__ == "__main__":
    P, R = build()
    r = (P * R).sum(axis=2)[:LIVE]
    P = P[:LIVE, :, :LIVE]
    print("COURIER GRID WITHOUT DISCOUNT")
    for a, name in enumerate(ACTIONS):
        pi = np.full(LIVE, a)
        if ends_surely(pi, P):
            best, v, history = policy_iteration(pi, P, r, 1.0)
            print(f"  from 'always {name}': {len(history)} evaluations, start worth {v[START]:.2f}")
        else:
            print(f"  from 'always {name}': from some cells it never ends, no finite value")
    print("  same arrows as with gamma 0.9:", (best == policy_iteration(best, P, r, 0.9)[0]).all())

    print("\nSTAY (pays 0) OR LEAVE (pays 1 and ends)")
    for gamma in (1.0, 0.9):
        for V in (0.0, 5.0):
            for _ in range(200):
                V_new = max(gamma * V, 1.0)
                if V_new == V:
                    break
                V = V_new
            print(f"  gamma {gamma}: value iteration settles at {V:.4g};"
                  f" stay looks like {gamma * V:.4g}, leave like 1")

    print("\nTHREE SHOPS, gamma 0.9: two policies are equally good")
    to = np.array([[1, 0], [1, 0], [0, 1]])      # shops A, B, C: where action 0 and action 1 lead
    pay = np.array([[0.0, 1.0], [1.0, 1.0], [1.0, 2.0]])
    P = np.zeros((3, 2, 3))
    P[np.arange(3)[:, None], np.arange(2), to] = 1
    pi = np.zeros(3, int)
    for k in range(1, 6):
        v = evaluate(pi, P, pay, 0.9)
        stay, go = action_values(v, P, pay, 0.9)[1]
        print(f"  round {k}: policy {pi}, shop B: stay {float(stay)!r}, go to A {float(go)!r}")
        pi = action_values(v, P, pay, 0.9).argmax(axis=1)
    first = np.zeros(3, int)
    print("  naive stop within 10,000 rounds:", naive_policy_iteration(first, P, pay, 0.9, 10_000))
    print("  with a margin of 1e-9: stops after", len(policy_iteration(first, P, pay, 0.9)[2]), "evaluations")
