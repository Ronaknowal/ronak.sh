"""The mountain path: a small world with a porter who knows the way.

Every step pays the number of the ground it is taken from. The hut and the ravine end a walk.
An outside limit of 60 steps cuts a walk. With chance `slide` the foot slides one place towards
the ravine instead of going where it should.
"""
import numpy as np

OLD = ["gggggggggg",
       "ggpppppggg",
       "ppp###ppph",
       "gggmmmgggg",
       "gggggggggg"]
CHANGED = ["gggggggggg",
           "ggpp#ppggg",
           "pppmmmppph",
           "gggmmmgggg",
           "gggggggggg"]
MOVES = [(-1, 0), (1, 0), (0, -1), (0, 1)]
NAMES = ["up", "down", "back", "ahead"]
UP, DOWN, BACK, AHEAD = range(4)
GROUND = {"p": -1.0, "g": -2.0, "m": -6.0}
HUT, RAVINE = 20.0, -40.0
GAMMA, SLIDE, LIMIT, START = 0.95, 0.1, 60, (2, 0)


class MountainPath:
    """Arrays for exact answers, reset and step for walks.

    P[s, a, t]: chance of the next place t. Entries n and n + 1 are the two ends, hut and ravine.
    r[s, a]: mean reward.
    """

    def __init__(self, rows=OLD, slide=SLIDE, ground=GROUND, limit=LIMIT):
        self.rows, self.slide, self.limit = rows, slide, limit
        self.places = [(i, j) for i, row in enumerate(rows) for j, c in enumerate(row) if c in "pgm"]
        self.index = {place: s for s, place in enumerate(self.places)}
        n = self.n = len(self.places)
        self.P = np.zeros((n, 4, n + 2))
        for s, (i, j) in enumerate(self.places):
            for a, (di, dj) in enumerate(MOVES):
                self.P[s, a, self._next(i, j, di, dj)] += 1 - slide
                self.P[s, a, self._next(i, j, 1, 0)] += slide
        self.cum = self.P.cumsum(2)
        self.pay = np.array([ground[rows[i][j]] for i, j in self.places])
        self.r = self.pay[:, None] + self.P[:, :, n:] @ [HUT, RAVINE]
        self.start = self.index[START]

    def _next(self, i, j, di, dj):
        i2, j2 = i + di, j + dj
        if i2 >= len(self.rows):
            return self.n + 1
        if i2 < 0 or j2 < 0 or j2 >= len(self.rows[0]) or self.rows[i2][j2] == "#":
            return self.index[(i, j)]
        return self.n if self.rows[i2][j2] == "h" else self.index[(i2, j2)]

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.s, self.t = self.start, 0
        return self.s, {}

    def step(self, a):
        s2 = min(self.n + 1, int(np.searchsorted(self.cum[self.s, a], self.rng.random(), side="right")))
        reward = self.pay[self.s] + (HUT if s2 == self.n else RAVINE if s2 == self.n + 1 else 0.0)
        self.t += 1
        terminated = s2 >= self.n
        truncated = not terminated and self.t >= self.limit
        self.s = s2
        return s2, reward, terminated, truncated, {}


# ---------------------------------------------------------------- exact answers

def even(world):
    return np.full((world.n, 4), 0.25)


def value(world, pi, r=None):
    """v_pi for every place. An end is worth nothing after the last reward."""
    r = world.r if r is None else r
    step = np.einsum("sa,sat->st", pi, world.P[:, :, :world.n])
    return np.linalg.solve(np.eye(world.n) - GAMMA * step, (pi * r).sum(1))


def best(world, r=None):
    """Best values v, q and one best policy, by value iteration."""
    r = world.r if r is None else r
    v = np.zeros(world.n)
    while True:
        q = r + GAMMA * world.P[:, :, :world.n] @ v
        new = q.max(1)
        done = abs(new - v).max() < 1e-11
        v = new
        if done:
            return v, q, np.eye(4)[(q >= v[:, None] - 1e-9).argmax(1)]


def visits(world, pi, gamma=GAMMA):
    """Expected visits d(s) from the start: a visit k steps later counts gamma^k."""
    step = np.einsum("sa,sat->st", pi, world.P[:, :, :world.n])
    return np.linalg.solve(np.eye(world.n) - gamma * step.T, np.eye(world.n)[world.start])


def outcome(world, pi):
    """Chances to reach the hut, to fall, and to be still walking when the limit cuts the walk."""
    x, hut, fall = np.eye(world.n)[world.start], 0.0, 0.0
    step = np.einsum("sa,sat->st", pi, world.P)
    for _ in range(world.limit):
        y = x @ step
        hut, fall, x = hut + y[world.n], fall + y[world.n + 1], y[:world.n]
    return hut, fall, x.sum()


def walk(world, pi, rng):
    """One walk: the list of (place, move), its end (0 hut, 1 ravine, 2 cut) and the last observation."""
    cum, cpi, n, s, out = world.cum, pi.cumsum(1), world.n, world.start, []
    for _ in range(world.limit):
        a = min(3, int(np.searchsorted(cpi[s], rng.random(), side="right")))
        out.append((s, a))
        s = min(n + 1, int(np.searchsorted(cum[s, a], rng.random(), side="right")))
        if s >= n:
            return out, s - n, s
    return out, 2, s


def show(world, pi):
    marks = "^v<>"
    return "\n".join(" ".join("H" if c == "h" else "#" if c == "#" else marks[pi[world.index[i, j]].argmax()]
                              for j, c in enumerate(row)) for i, row in enumerate(world.rows))


if __name__ == "__main__":
    world = MountainPath()
    v, q, porter = best(world)
    seen = visits(world, porter, 1.0) > 1e-12
    print(f"places {world.n}, seen under the porter {seen.sum()}; changed path: {MountainPath(CHANGED).n} places")
    for name, pi in (("porter", porter), ("even random steps", even(world)), ("always ahead", np.eye(4)[np.full(world.n, AHEAD)])):
        hut, fall, on = outcome(world, pi)
        print(f"{name:18} value {value(world, pi)[world.start]:7.2f}   hut {hut:.4f}   ravine {fall:.4f}   still walking {on:.4f}")
    print(f"steps of a porter's walk, on average: {visits(world, porter, 1.0).sum():.1f}")
    calm = MountainPath(slide=0.0)
    print(f"places on the porter's way on a calm day: {(visits(calm, best(calm)[2], 1.0) > 0).sum()}")
    print("the porter's move in every place:")
    print(show(world, porter))
