"""The cliff as tables, as an environment with reset() and step(), and solved exactly.

The world is the cliff-walking example of Sutton and Barto (Reinforcement Learning).
Run this file to print the exact scores of three roads and where the best road changes.
"""
import numpy as np

ROWS, COLUMNS = 4, 12
START, GOAL = (3, 0), (3, 11)
ACTIONS = ("up", "down", "left", "right")
MOVES = ((-1, 0), (1, 0), (0, -1), (0, 1))
STATES, K = ROWS * COLUMNS, len(ACTIONS)


def number(cell):
    return cell[0] * COLUMNS + cell[1]


def is_cliff(cell):
    return cell[0] == 3 and 1 <= cell[1] <= 10


# The cells where the cart can stand and choose: not the goal, not the cliff.
LIVE = np.array([number((r, c)) for r in range(ROWS) for c in range(COLUMNS)
                 if (r, c) != GOAL and not is_cliff((r, c))])


def build(fall=-100.0):
    """after[s, a] is the next cell, reward[s, a] the pay, ends[s, a] whether the episode ends."""
    after = np.zeros((STATES, K), int)
    reward = np.full((STATES, K), -1.0)
    ends = np.zeros((STATES, K), bool)
    for s in range(STATES):
        row, column = divmod(s, COLUMNS)
        for a, (down, right) in enumerate(MOVES):
            cell = (min(max(row + down, 0), ROWS - 1), min(max(column + right, 0), COLUMNS - 1))
            if is_cliff(cell):                 # a fall: back to the start, and the episode goes on
                after[s, a], reward[s, a] = number(START), fall
            else:
                after[s, a], ends[s, a] = number(cell), cell == GOAL
    return after, reward, ends


class Cliff:
    """The same world, one step at a time. step_limit cuts an episode short."""

    def __init__(self, step_limit=None):
        self.after, self.reward, self.ends = build()
        self.step_limit, self.s = step_limit, None

    def reset(self, seed=None):                # nothing here is random; seed keeps the usual form
        self.s, self.t = number(START), 0
        return self.s, {}

    def step(self, action):
        if self.s is None:
            raise RuntimeError("the episode is over: call reset() first")
        after, reward = int(self.after[self.s, action]), float(self.reward[self.s, action])
        terminated = bool(self.ends[self.s, action])
        self.t += 1
        truncated = not terminated and self.t == self.step_limit
        self.s = None if terminated or truncated else after
        return after, reward, terminated, truncated, {}


def best_q(epsilon, world=None):
    """q_eps: repeat Q <- r + (1 - epsilon) max Q' + epsilon mean Q' until nothing moves (gamma = 1)."""
    after, reward, ends = world or build()
    Q = np.zeros((STATES, K))
    for _ in range(200_000):
        v = (1 - epsilon) * Q.max(axis=1) + epsilon * Q.mean(axis=1)
        backup = reward + np.where(ends, 0.0, v[after])
        change, Q = np.abs(backup - Q).max(), backup
        if change < 1e-11:
            break
    return Q


def epsilon_greedy(Q, epsilon):
    """Chance of every action: epsilon spread over all K, the rest shared by the best ones."""
    best = np.isclose(Q, Q.max(axis=1, keepdims=True), atol=1e-8)
    return epsilon / K + (1 - epsilon) * best / best.sum(axis=1, keepdims=True)


def expected_return(policy, world=None):
    """Exact expected return from the start: one linear equation for each cell."""
    after, reward, ends = world or build()
    A, b = np.eye(STATES), np.zeros(STATES)
    for s in LIVE:
        b[s] = policy[s] @ reward[s]
        for a in range(K):
            if not ends[s, a]:
                A[s, after[s, a]] -= policy[s, a]
    return np.linalg.solve(A, b)[number(START)]


def follow(Q, world=None):
    """Drive the best action of every cell from the start. Returns (cells, return);
    the return is None if the cart runs in a circle and never arrives."""
    after, reward, ends = world or build()
    s, cells, total = number(START), [number(START)], 0.0
    for _ in range(STATES):
        a = int(np.argmax(Q[s]))
        total += reward[s, a]
        s = int(after[s, a])
        cells.append(s)
        if ends[cells[-2], a]:
            return cells, total
    return cells, None


def road(row):
    """A hand-made table for driving along one row: climb or sink to it, go right, then down."""
    Q = np.full((STATES, K), -1.0)
    for s in range(STATES):
        r, c = divmod(s, COLUMNS)
        a = 1 if c == COLUMNS - 1 else 3 if r == row else 0 if r > row else 1
        Q[s, a] = 0.0
    return Q


ROADS = {"edge": 2, "middle": 1, "top": 0}
NAME = {-13.0: "edge", -15.0: "middle", -17.0: "top"}


def main():
    print("road     exploration off   random move with chance 0.1")
    for name, row in ROADS.items():
        off = expected_return(epsilon_greedy(road(row), 0.0))
        on = expected_return(epsilon_greedy(road(row), 0.1))
        print(f"{name:8s}{off:12.0f}{on:22.2f}")

    print("\nbest values from the start")
    for epsilon in (0.0, 0.1):
        Q = best_q(epsilon)
        value = expected_return(epsilon_greedy(Q, epsilon))
        print(f"  epsilon {epsilon}: {value:7.2f}   its road, exploration off: {follow(Q)[1]:.0f}")
    print(f"  a cart that always moves at random: {expected_return(np.full((STATES, K), 1 / K)):,.0f}")

    print("\nwhere the best road changes")
    for low, high in ((0.001, 0.02), (0.1, 0.2)):
        first, last = follow(best_q(low))[1], follow(best_q(high))[1]
        while high - low > 1e-5:
            middle = (low + high) / 2
            if follow(best_q(middle))[1] == first:
                low = middle
            else:
                high = middle
        print(f"  {NAME[first]} to {NAME[last]} at epsilon {high:.4f}")


if __name__ == "__main__":
    main()
