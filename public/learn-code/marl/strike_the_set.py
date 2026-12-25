"""Strike the set: two hands clear a small dark stage. An invented world.

The stage has 3 x 5 cells. Mira starts at the left edge, Joss at the right edge.
A light piece needs one hand on its cell (+1). A heavy piece needs both hands on
its cell in the same step (+3). Every step costs 0.1 until both pieces are gone.
After 12 steps the curtain rises. That limit belongs to the task, so it is a true
ending and the clock is part of what each hand sees.

A hand sees: its own cell, the partner's cell, which pieces are left, the clock,
and a piece's place once it has stood within one cell of it (it keeps a note).

One object plays `n` nights at the same time.
"""
import numpy as np

HEIGHT, WIDTH, LIMIT = 3, 5, 12
MOVES = np.array([[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]])   # stay, up, down, left, right
START = np.array([[1, 0], [1, 4]])                             # Mira, Joss
FREE = np.array([cell for cell in range(15) if cell not in (5, 9)])
LIGHT, HEAVY = 0, 1


def draw_layouts(rng, n):
    """Two different free cells per night: light piece, heavy piece."""
    return FREE[np.argsort(rng.random((n, len(FREE))), axis=1)[:, :2]]


class Strike:
    def __init__(self, n):
        self.n = n

    def reset(self, seed=None, layouts=None):
        if layouts is None:
            layouts = draw_layouts(np.random.default_rng(seed), self.n)
        self.place = np.stack([layouts // WIDTH, layouts % WIDTH], -1)   # night, piece, (row, column)
        self.hand = np.tile(START, (self.n, 1, 1))                       # night, hand, (row, column)
        self.left = np.ones((self.n, 2), bool)
        self.noted = np.zeros((self.n, 2, 2), bool)                      # night, hand, piece
        self.time, self.ended = 0, np.zeros(self.n, bool)
        self._look()
        return self.obs(), {"acts": np.ones((self.n, 2), bool)}

    def _look(self):
        away = np.abs(self.hand[:, :, None] - self.place[:, None]).max(-1)
        self.noted |= away <= 1

    def step(self, action):
        """action: (n, 2). One reward for the team."""
        running = ~self.ended
        moved = np.clip(self.hand + MOVES[action], 0, [HEIGHT - 1, WIDTH - 1])
        self.hand = np.where(running[:, None, None], moved, self.hand)
        on = (self.hand[:, :, None] == self.place[:, None]).all(-1)      # night, hand, piece
        light = running & self.left[:, LIGHT] & on[:, :, LIGHT].any(1)
        heavy = running & self.left[:, HEAVY] & on[:, :, HEAVY].all(1)
        reward = 1.0 * light + 3.0 * heavy - 0.1 * running
        self.left[:, LIGHT] &= ~light
        self.left[:, HEAVY] &= ~heavy
        self._look()
        self.time += 1
        terminated = ~self.left.any(1) | (self.time >= LIMIT)
        self.ended = self.ended | terminated
        truncated = np.zeros(self.n, bool)
        return self.obs(), reward, self.ended.copy(), truncated, {"acts": np.repeat(~self.ended[:, None], 2, 1)}

    def _one_hot(self, position):
        out = np.zeros(position.shape[:-1] + (HEIGHT * WIDTH,), np.float32)
        np.put_along_axis(out, (position[..., 0] * WIDTH + position[..., 1])[..., None], 1, -1)
        return out

    def obs(self):
        """What each hand sees: (n, 2, 63)."""
        hand, piece = self._one_hot(self.hand), self._one_hot(self.place) * self.left[..., None]
        clock = np.full((self.n, 1), self.time / LIMIT, np.float32)
        views = [np.concatenate([hand[:, i], hand[:, 1 - i], (piece * self.noted[:, i, :, None]).reshape(self.n, 30),
                                 self.left, clock], 1) for i in (0, 1)]
        return np.stack(views, 1).astype(np.float32)

    def state(self):
        """Everything, for a critic during training: (n, 67). It holds each hand's notes too."""
        hand, piece = self._one_hot(self.hand), self._one_hot(self.place) * self.left[..., None]
        clock = np.full((self.n, 1), self.time / LIMIT)
        return np.concatenate([hand.reshape(self.n, 30), piece.reshape(self.n, 30), self.noted.reshape(self.n, 4),
                               self.left, clock], 1).astype(np.float32)


# --------------------------------------------------------------- simple teams

def toward(here, there):
    gap = there - here
    move = np.zeros(len(here), int)
    move[gap[:, 1] > 0], move[gap[:, 1] < 0] = 4, 3
    move[gap[:, 0] > 0], move[gap[:, 0] < 0] = 2, 1
    return move


def hand_rule(env):
    """Go to a noted piece; with none noted, walk towards the partner. Uses only what the hand sees."""
    moves = []
    for i in (0, 1):
        me, other = env.hand[:, i], env.hand[:, 1 - i]
        goal = other.copy()
        heavy = env.noted[:, i, HEAVY] & env.left[:, HEAVY]
        goal[heavy] = env.place[heavy, HEAVY]
        nearer = np.abs(me - env.place[:, LIGHT]).sum(1) <= np.abs(other - env.place[:, LIGHT]).sum(1)
        light = env.noted[:, i, LIGHT] & env.left[:, LIGHT] & (nearer | ~heavy)
        goal[light] = env.place[light, LIGHT]
        moves.append(toward(me, goal))
    return np.stack(moves, 1)


def play(env, choose, seed=None, layouts=None):
    """Mean return and share of nights with both pieces gone."""
    env.reset(seed, layouts)
    total = np.zeros(env.n)
    for _ in range(LIMIT):
        _, reward, *_ = env.step(choose(env))
        total += reward
    return total.mean(), (~env.left.any(1)).mean()


def told_everything():
    """Best mean return if both hands knew both places: a ceiling. Backward recursion on all 156 layouts."""
    cells = [(row, column) for row in range(HEIGHT) for column in range(WIDTH)]
    after = np.array([[min(max(r + dr, 0), HEIGHT - 1) * WIDTH + min(max(c + dc, 0), WIDTH - 1)
                       for dr, dc in MOVES] for r, c in cells])
    here = np.arange(15)
    best = []
    for light in FREE:
        for heavy in FREE:
            if light == heavy:
                continue
            value = {(l, k): np.zeros((15, 15)) for l in (0, 1) for k in (0, 1)}
            for _ in range(LIMIT):
                new = {(0, 0): np.zeros((15, 15))}
                for l, k in ((0, 1), (1, 0), (1, 1)):
                    takes_light = l * ((here[:, None] == light) | (here[None] == light))
                    takes_heavy = k * ((here[:, None] == heavy) & (here[None] == heavy))
                    arrive = np.empty((15, 15))
                    for tl in (0, 1):
                        for tk in (0, 1):
                            where = (takes_light == tl) & (takes_heavy == tk)
                            if where.any():
                                arrive[where] = (-0.1 + tl + 3 * tk + value[max(l - tl, 0), max(k - tk, 0)])[where]
                    new[l, k] = np.max([arrive[np.ix_(after[:, a], after[:, b])] for a in range(5) for b in range(5)], 0)
                value = new
            best.append(value[1, 1][5, 9])
    return np.mean(best)


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    print("20,000 nights each         return   both gone")
    for name, rule in (("random moves", lambda env: rng.integers(5, size=(env.n, 2))), ("hand rule", hand_rule)):
        value, gone = play(Strike(20000), rule, seed=1)
        print(f"{name:<24} {value:8.3f} {gone:10.1%}")
    print(f"{'told everything, best':<24} {told_everything():8.3f}")
