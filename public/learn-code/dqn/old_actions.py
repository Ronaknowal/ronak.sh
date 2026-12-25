"""What do n-step targets learn when the actions inside them came from an exploring policy?

Exact answers on the courier grid (gamma 0.9). The stored actions are greedy with
chance 1 - epsilon and random otherwise. No ratio corrects them, as in DQN and Rainbow.
"""
import numpy as np

from courier_grid import INDEX, LIVE, START, build

GAMMA = 0.9
P, R3 = build()
R = (P * R3).sum(2)
P = P.copy()
P[LIVE:] = 0                                  # an ending has no next value


def settle(n, epsilon):
    """Repeat the exact n-step backup until the table stops changing."""
    Q = np.zeros(R.shape)
    while True:
        act = (1 - epsilon) * np.eye(4)[Q.argmax(1)] + epsilon / 4
        value = Q.max(1)                      # the maximum after n steps
        for _ in range(n - 1):                # n - 1 stored actions before it
            value = (act * (R + GAMMA * P @ value)).sum(1)
        new = R + GAMMA * P @ value
        if abs(new - Q).max() < 1e-12:
            return new
        Q = new


def worth(Q):
    """True value of the policy that is greedy for Q."""
    a, s = Q.argmax(1), np.arange(len(Q))
    return np.linalg.solve(np.eye(len(Q)) - GAMMA * P[s, a], R[s, a])


if __name__ == "__main__":
    best = settle(1, 0)
    start = INDEX[START]
    print("learned value of the start; in brackets, the most a cell loses under the greedy policy")
    print("epsilon      n = 1          n = 3          n = 5          n = 10")
    for epsilon in (0, 0.1, 0.3, 1):
        cells = []
        for n in (1, 3, 5, 10):
            Q = settle(n, epsilon)
            loss = (best.max(1) - worth(Q)).max()
            cells.append(f"{Q[start].max():6.2f} ({abs(loss):.2f})")
        print(f"{epsilon:7.1f}  " + "  ".join(cells))
