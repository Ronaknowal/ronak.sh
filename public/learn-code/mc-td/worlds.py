"""The worlds of this lesson: a repair desk, random walks and the courier grid.

Each world is a Markov reward process: the policy is already fixed, so there is
nothing to choose. moves[s] lists (chance, reward, state after); None is the end.
"""
import numpy as np

import courier_grid

POST, COUNTER, TEST, FIX = range(4)
DESK_NAMES = ("Post", "Counter", "Test", "Fix")


class RewardProcess:
    def __init__(self, names, moves, starts, limit=None):
        self.names, self.moves, self.limit = names, moves, limit
        self.start_states = list(starts)
        self.start_chances = np.array([starts[s] for s in self.start_states], float)
        self.rng = np.random.default_rng()
        self.s, self.steps = None, 0

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.s = int(self.rng.choice(self.start_states, p=self.start_chances))
        self.steps = 0
        return self.s, {}

    def step(self, action=None):
        """One step. No action is needed, because the policy is part of the world."""
        if self.s is None:
            raise RuntimeError("the episode is over: call reset() first")
        draw, total = self.rng.random(), 0.0
        for chance, reward, after in self.moves[self.s]:
            total += chance
            if draw < total:
                break
        self.steps += 1
        terminated = after is None                       # the task itself ended
        truncated = not terminated and self.steps == self.limit   # only our record ends
        self.s = None if terminated or truncated else after
        return after, float(reward), terminated, truncated, {}

    def tables(self):
        """P_pi and r_pi, for the states in which something still happens."""
        size = len(self.names)
        P, r = np.zeros((size, size)), np.zeros(size)
        for s, options in enumerate(self.moves):
            for chance, reward, after in options:
                r[s] += chance * reward
                if after is not None:
                    P[s, after] += chance
        return P, r

    def exact_values(self, gamma):
        P, r = self.tables()
        return np.linalg.solve(np.eye(len(r)) - gamma * P, r)


def collect(world):
    """One episode as a list of (state, reward, state after, terminated)."""
    s, _ = world.reset()
    sheet, terminated, truncated = [], False, False
    while not (terminated or truncated):
        after, reward, terminated, truncated, _ = world.step()
        sheet.append((s, reward, after, terminated))
        s = after
    return sheet


def repair_desk(fail=0.5, post=0.5, limit=None):
    """Rewards are hours of work. A failed radio is fixed and tested again."""
    moves = [[(1.0, 1, TEST)], [(1.0, 0, TEST)],
             [(1 - fail, 1, None), (fail, 1, FIX)], [(1.0, 2, TEST)]]
    return RewardProcess(DESK_NAMES, moves, {POST: post, COUNTER: 1 - post}, limit)


def random_walk(size=19):
    """Start in the middle, step to either side; -1 off one end, +1 off the other."""
    moves = []
    for s in range(size):
        down = (0.5, -1, None) if s == 0 else (0.5, 0, s - 1)
        up = (0.5, 1, None) if s == size - 1 else (0.5, 0, s + 1)
        moves.append([down, up])
    return RewardProcess([str(s + 1) for s in range(size)], moves, {size // 2: 1.0})


def best_moves(P, R, gamma=0.9, sweeps=500):
    v = np.zeros(len(P))
    for _ in range(sweeps):
        q = (P * (R + gamma * v)).sum(axis=2)
        v = q.max(axis=1)
    return q.argmax(axis=1)


def courier_process(random_share=0.2):
    """The courier grid under one policy: the best move, or, with chance
    random_share, one of the four moves at random. Starts in any live cell."""
    P, R = courier_grid.build()
    live = courier_grid.LIVE
    policy = np.full((live, 4), random_share / 4)
    policy[np.arange(live), best_moves(P, R)[:live]] += 1 - random_share
    moves = []
    for s in range(live):
        options = []
        for after in range(len(P)):
            chance = policy[s] @ P[s, :, after]
            if chance > 0:
                reward = R[s, P[s, :, after] > 0, after][0]   # depends on `after` only
                options.append((chance, reward, after if after < live else None))
        moves.append(options)
    names = [str(cell) for cell in courier_grid.CELLS]
    return RewardProcess(names, moves, {s: 1 / live for s in range(live)}), policy


if __name__ == "__main__":
    for title, world, gamma in (("repair desk", repair_desk(), 1.0),
                                ("walk, 19 states", random_walk(19), 1.0),
                                ("courier grid", courier_process()[0], 0.9)):
        print(title)
        print("  " + "  ".join(f"{n} {v:.2f}" for n, v in zip(world.names, world.exact_values(gamma))))
