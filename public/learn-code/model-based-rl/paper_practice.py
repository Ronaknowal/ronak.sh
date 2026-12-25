"""A gardener who practises only on paper: the policy improves inside the notebook, never outside.

One number for each move of each cell; the policy takes a move with probability softmax(numbers).
A round raises the numbers of moves that the notebook calls better than average. All values exact.
"""
import numpy as np

from maze import BEFORE, F, GAMMA, HEDGE, RIGHT, S, SHUT, WITH_GAP


def worth(nxt, policy, sweeps=300):
    V = np.zeros(len(nxt))
    for _ in range(sweeps):
        Q = np.where(nxt == F, 1.0, GAMMA * V[nxt])
        V = (policy * Q).sum(1)
        V[F] = 0
    return V, Q


false_line = SHUT.copy()
false_line[BEFORE, RIGHT], false_line[HEDGE] = HEDGE, WITH_GAP[HEDGE]
SHOWN = [0, 3, 5, 10, 20, 30, 50, 100, 300, 1000, 3000]

if __name__ == "__main__":
    for name, book in (("notebook with the false line", false_line), ("correct notebook", SHUT)):
        numbers, rows = np.zeros((len(SHUT), 4)), []
        for k in range(max(SHOWN) + 1):
            policy = np.exp(numbers - numbers.max(1, keepdims=True))
            policy /= policy.sum(1, keepdims=True)
            V, Q = worth(book, policy)
            if k in SHOWN:
                rows.append((k, V[S], worth(SHUT, policy)[0][S]))
            numbers += 2 * (Q - V[:, None])
        print(name)
        print("  rounds   ", *[f"{k:6d}" for k, _, _ in rows])
        print("  promised ", *[f"{p:6.3f}" for _, p, _ in rows])
        print("  received ", *[f"{r:6.3f}" for _, _, r in rows])
