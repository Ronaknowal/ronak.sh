"""The courier grid as two tables and as an environment you can step through.

Adapted from the 4 x 3 world of Russell and Norvig, with our own rewards.
Run this file to print the world and check that the tables and step() agree.
"""
import numpy as np

ROWS, COLUMNS = 3, 4
WALL, DROP_OFF, PIT = (1, 1), (0, 3), (1, 3)
START = (2, 0)
ACTIONS = ("up", "down", "left", "right")
MOVES = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}
SIDES = {"up": ("left", "right"), "down": ("left", "right"),
         "left": ("up", "down"), "right": ("up", "down")}

# Nine cells where a choice is made, then the two cells that end the episode.
CELLS = [(row, column) for row in range(ROWS) for column in range(COLUMNS)
         if (row, column) not in (WALL, DROP_OFF, PIT)]
STATES = CELLS + [DROP_OFF, PIT]
INDEX = {cell: s for s, cell in enumerate(STATES)}
LIVE = len(CELLS)                      # states 0 to 8; 9 and 10 are endings


def land(cell, direction):
    """Where one push from cell ends up: the wall and the edge push back."""
    row, column = cell[0] + MOVES[direction][0], cell[1] + MOVES[direction][1]
    return (row, column) if (row, column) in INDEX else cell


def build(move_reward=-1.0, slip=0.1, drop_off=10.0, pit=-10.0):
    """P[s, a, s'] is a chance; R[s, a, s'] is the reward of that move."""
    P = np.zeros((len(STATES), len(ACTIONS), len(STATES)))
    R = np.zeros_like(P)
    for cell in CELLS:
        s = INDEX[cell]
        for a, action in enumerate(ACTIONS):
            pushes = [(action, 1 - 2 * slip)] + [(side, slip) for side in SIDES[action]]
            for direction, chance in pushes:
                after = land(cell, direction)
                P[s, a, INDEX[after]] += chance
                R[s, a, INDEX[after]] = move_reward + {DROP_OFF: drop_off, PIT: pit}.get(after, 0.0)
    for s in range(LIVE, len(STATES)):
        P[s, :, s] = 1.0               # an ending leads only to itself, reward 0
    return P, R


class CourierGrid:
    """The same world, one step at a time."""

    def __init__(self, **settings):
        self.P, self.R = build(**settings)
        running = self.P.cumsum(axis=2)            # running totals of each row
        self.marks = running / running[:, :, -1:]  # the last one is exactly 1
        self.rng = np.random.default_rng()
        self.s = None

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.s = INDEX[START]
        return self.s, {}

    def step(self, action):
        if self.s is None or self.s >= LIVE:
            raise RuntimeError("the episode is over: call reset() first")
        if action not in range(len(ACTIONS)):
            raise ValueError("action must be 0, 1, 2 or 3")
        # Draw a number in [0, 1) and take the first state whose mark lies above it.
        after = int(np.searchsorted(self.marks[self.s, action], self.rng.random(), side="right"))
        reward = float(self.R[self.s, action, after])
        self.s = after
        terminated = after >= LIVE     # the task itself has ended
        truncated = False              # this world never cuts an episode short
        return after, reward, terminated, truncated, {}


if __name__ == "__main__":
    P, R = build()
    print("tables:", P.shape, "states x actions x next states")
    print("every row of chances sums to 1:", np.allclose(P.sum(axis=2), 1))

    s, a = INDEX[(0, 2)], ACTIONS.index("right")
    print("\nfrom (0, 2), action right:")
    for after in np.flatnonzero(P[s, a]):
        print(f"  to {STATES[after]}  chance {P[s, a, after]:.1f}  reward {R[s, a, after]:+.0f}")
    print(f"  expected reward {(P[s, a] * R[s, a]).sum():+.1f}")

    env = CourierGrid()
    env.reset(seed=0)
    counts, total = np.zeros(len(STATES)), 40_000
    for _ in range(total):
        env.s = s                      # put the courier back and try again
        counts[env.step(a)[0]] += 1
    print(f"\nthe same move, {total:,} times through step():")
    for after in np.flatnonzero(counts):
        print(f"  to {STATES[after]}  share {counts[after] / total:.3f}")

    state, _ = env.reset(seed=3)
    print("\none episode, first up, up, then right each time:")
    for t in range(100):
        action = 0 if STATES[state] in ((2, 0), (1, 0)) else 3
        after, reward, terminated, truncated, _ = env.step(action)
        print(f"  t={t}  {STATES[state]}  {ACTIONS[action]:5s}  reward {reward:+.0f}  ->  {STATES[after]}")
        state = after
        if terminated or truncated:
            break
