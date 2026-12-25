"""The lost ring: a house of six rooms, one reward, and exact answers.

reset() and step() follow the usual contract:
    obs, info = env.reset(seed)
    obs, reward, terminated, truncated, info = env.step(action)
"""
import numpy as np

PLAN = ["#############",
        "#S..#...#...#",
        "#...#...#...#",
        "#.......#...#",
        "#...#...#...#",
        "##.###.###.##",
        "#...#...#...#",
        "#...#.......#",
        "#.T.#...#..R#",
        "#############"]          # S start, R ring, T television
ACTIONS = ["up", "down", "left", "right", "press"]
MOVES = [(-1, 0), (1, 0), (0, -1), (0, 1), (0, 0)]
GAMMA, EVENING = 0.95, 100       # discount; steps after which an evening is cut

CELLS = [(r, c) for r, row in enumerate(PLAN) for c, ch in enumerate(row) if ch != "#"]
INDEX = {cell: i for i, cell in enumerate(CELLS)}
S, A = len(CELLS), len(ACTIONS)
NEXT = np.array([[INDEX.get((r + dr, c + dc), INDEX[r, c]) for dr, dc in MOVES] for r, c in CELLS])
START, RING, TV = (next(INDEX[r, c] for r, c in CELLS if PLAN[r][c] == ch) for ch in "SRT")
TV_ROOM = np.array([r >= 6 and c <= 3 for r, c in CELLS])
FIRST_ROOM = np.array([r <= 4 and c <= 3 for r, c in CELLS])


class LostRing:
    def reset(self, seed=None):
        self.s, self.t = START, 0
        return self.s, {}

    def step(self, action):
        self.s, self.t = int(NEXT[self.s, action]), self.t + 1
        terminated = self.s == RING
        return self.s, float(terminated), terminated, self.t >= EVENING and not terminated, {}


def distances():
    """Steps from every cell to the ring, walking round the walls."""
    d = np.full(S, 10 ** 6)
    d[RING] = 0
    for _ in range(S):
        d = np.minimum(d, 1 + d[NEXT].min(1))
    return d


def best_values(payment=None, gamma=GAMMA, sweeps=3000):
    """Value iteration. payment[s, a] is added to the real reward. The ring ends the evening: value 0 there."""
    reward = (NEXT == RING) * 1.0 + (0 if payment is None else payment)
    v = np.zeros(S)
    for _ in range(sweeps):
        q = reward + gamma * np.where(NEXT == RING, 0, v[NEXT])
        v = q.max(1)
        v[RING] = 0
    return q, v


def walk(q, steps=60):
    """Follow the best action from the start. Returns the cells and whether the ring was reached."""
    s, path = START, [CELLS[START]]
    for _ in range(steps):
        s = int(NEXT[s, q[s].argmax()])
        path.append(CELLS[s])
        if s == RING:
            return path, True
    return path, False
