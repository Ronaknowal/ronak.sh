"""Expected SARSA with one exploration rate for acting and another inside the target.

The windy grid is an example of Sutton and Barto: 7 rows, 10 columns, reward -1 a move, and in
some columns the wind lifts the mover by one or two rows. Everything here is certain, gamma = 1.
"""
import numpy as np

ROWS, COLUMNS, START, GOAL = 7, 10, (3, 0), (3, 7)
WIND = (0, 0, 0, 1, 1, 1, 2, 2, 1, 0)
MOVES = ((-1, 0), (1, 0), (0, -1), (0, 1))             # up, down, left, right


def move(cell, a):
    row = min(max(cell[0] + MOVES[a][0] - WIND[cell[1]], 0), ROWS - 1)
    return row, min(max(cell[1] + MOVES[a][1], 0), COLUMNS - 1)


def read(values, epsilon):
    return (1 - epsilon) * values.max(axis=-1) + epsilon * values.mean(axis=-1)


def exact(epsilon):
    """Repeat the backup in every cell until nothing changes; return the value of the start."""
    Q = np.zeros((ROWS, COLUMNS, 4))
    while True:
        v = read(Q, epsilon)
        v[GOAL] = 0.0
        new = np.array([[[-1 + v[move((r, c), a)] for a in range(4)] for c in range(COLUMNS)] for r in range(ROWS)])
        if np.abs(new - Q).max() < 1e-10:
            return read(new[START], epsilon)
        Q = new


def learn(act_epsilon, target_epsilon, episodes=5000, alpha=0.5, seed=0):
    rng, Q = np.random.default_rng(seed), np.zeros((ROWS, COLUMNS, 4))
    for _ in range(episodes):
        cell = START
        while cell != GOAL:
            values = Q[cell]
            best = np.flatnonzero(values == values.max())
            a = rng.integers(4) if rng.random() < act_epsilon else rng.choice(best)
            after = move(cell, a)
            value = 0.0 if after == GOAL else read(Q[after], target_epsilon)
            Q[cell][a] += alpha * (-1 + value - Q[cell][a])
            cell = after
    return read(Q[START], target_epsilon)


def main():
    print("actor explores  target explores  learned value of the start    exact")
    for act_epsilon, target_epsilon in ((0.1, 0.1), (0.1, 0.0), (0.3, 0.1), (0.3, 0.0)):
        learned = learn(act_epsilon, target_epsilon)
        print(f"{act_epsilon:14}{target_epsilon:17}{learned:30.3f}{exact(target_epsilon):9.3f}")


if __name__ == "__main__":
    main()
