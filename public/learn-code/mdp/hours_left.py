"""Backward recursion for any small world given as tables."""
import numpy as np

STATES, ACTIONS = ("charged", "low"), ("easy", "rush")
# P[s, a, s'] is the chance of the next state, r[s, a] the expected reward.
P = np.array([[[0.8, 0.2], [0.3, 0.7]],
              [[0.4, 0.6], [0.0, 1.0]]])
r = np.array([[3.0, 5.0],
              [0.0, 0.4 * 5 + 0.6 * -5]])


def work_backwards(P, r, hours, gamma=1.0):
    v = np.zeros(P.shape[0])               # v_0: no hours left, nothing to earn
    steps = []
    for h in range(1, hours + 1):
        q = r + gamma * P @ v              # q_h(s, a) = r(s, a) + sum of p * v_(h-1)
        v = q.max(axis=1)                  # v_h(s): the better action
        steps.append((h, q, q.argmax(axis=1), v))
    return steps


if __name__ == "__main__":
    print("hours   charged                    low")
    print(" left   easy   rush   best action  easy   rush   best action")
    for h, q, best, v in work_backwards(P, r, 6):
        cells = [f"{q[s, 0]:5.1f}  {q[s, 1]:5.1f}   {ACTIONS[best[s]]:11s}" for s in (0, 1)]
        print(f"{h:5d}  " + "  ".join(cells).rstrip())

    # The same hours when the courier always takes the larger reward of this hour.
    v = np.zeros(2)
    for h in range(1, 7):
        v = np.array([r[0, 1] + P[0, 1] @ v, r[1, 0] + P[1, 0] @ v])
        if h in (1, 2, 6):
            print(f"larger reward now, hours left {h}, from charged: {v[0]:.3f}")
