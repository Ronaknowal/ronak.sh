"""The dock: five planks, a pile that pays 3 a step, a ferry that pays 30 once.

Reset and step follow Gymnasium's contract, written here in plain Python:
    obs, info = env.reset(seed=None)
    obs, reward, terminated, truncated, info = env.step(action)
"""
import numpy as np

PLANKS, FERRY = 5, 5              # observations 0 to 4, and 5 once aboard
LEFT, STAY, RIGHT = 0, 1, 2
LETTER = "LSR"
PILE_PAY, FERRY_PAY, GAMMA = 3.0, 30.0, 0.95


def move(plank, action, ferry_pay=FERRY_PAY):
    """The world's rule: next observation, reward, and whether the task ended."""
    if action == LEFT:
        return max(plank - 1, 0), 0.0, False
    if action == STAY:
        return plank, PILE_PAY if plank == PLANKS - 1 else 0.0, False
    if plank == PLANKS - 1:
        return FERRY, ferry_pay, True
    return plank + 1, 0.0, False


class Dock:
    """The task itself. It has a true ending and knows nothing about a clock."""

    n_actions = 3

    def __init__(self):
        self.rng = np.random.default_rng()
        self.plank = None         # None means: call reset first

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.plank = int(self.rng.integers(PLANKS))
        return self.plank, {}

    def step(self, action):
        if self.plank is None:
            raise RuntimeError("the episode is over: call reset() before step()")
        if action not in (LEFT, STAY, RIGHT):
            raise ValueError(f"action must be 0, 1 or 2, got {action!r}")
        obs, reward, terminated = move(self.plank, action)
        self.plank = None if terminated else obs
        return obs, reward, terminated, False, {}


class TimeLimit:
    """Wrapper: stop watching after `limit` steps. An outside limit, so truncated."""

    def __init__(self, env, limit):
        self.env, self.limit, self.n_actions = env, limit, env.n_actions
        self.steps = None

    def reset(self, seed=None):
        self.steps = 0
        return self.env.reset(seed)

    def step(self, action):
        if self.steps is None:
            raise RuntimeError("the episode is over: call reset() before step()")
        obs, reward, terminated, truncated, info = self.env.step(action)
        self.steps += 1
        truncated = truncated or self.steps >= self.limit
        if terminated or truncated:
            self.steps = None
        return obs, reward, terminated, truncated, info


class Shift:
    """Wrapper: the shift is part of the task. Show the steps left; end for real."""

    def __init__(self, env, length):
        self.env, self.length, self.n_actions = env, length, env.n_actions
        self.left = None

    def reset(self, seed=None):
        obs, info = self.env.reset(seed)
        self.left = self.length
        return (obs, self.left), info

    def step(self, action):
        if not self.left:
            raise RuntimeError("the shift is over: call reset() before step()")
        obs, reward, terminated, truncated, info = self.env.step(action)
        self.left -= 1
        seen = (obs, self.left)
        terminated = terminated or self.left == 0
        if terminated:
            self.left = None
        return seen, reward, terminated, truncated, info


def td_target(reward, terminated, next_value, gamma=GAMMA):
    """The rule of this lesson. `truncated` is not needed, and that is the point."""
    return reward + gamma * (1 - terminated) * next_value


def cut_share(limit):
    """c(plank, action): share of visits that fall on the last step before a cut.
    Exact, for uniformly random actions and a random first plank."""
    where = np.full(PLANKS, 1 / PLANKS)
    visits, last = np.zeros((PLANKS, 3)), np.zeros((PLANKS, 3))
    for t in range(limit):
        after = np.zeros(PLANKS)
        for plank in range(PLANKS):
            for action in range(3):
                mass = where[plank] / 3
                obs, _, terminated = move(plank, action)
                visits[plank, action] += mass
                if not terminated:
                    after[obs] += mass
                    if t == limit - 1:
                        last[plank, action] += mass
        where = after
    return last / visits


def exact_values(limit=None, ferry_pay=FERRY_PAY, gamma=GAMMA):
    """Best action values. With a limit: what the learner heads for when it
    counts a cut as an ending. Without: the task's own values."""
    c = np.zeros((PLANKS, 3)) if limit is None else cut_share(limit)
    Q = np.zeros((PLANKS, 3))
    while True:
        best, new = Q.max(1), np.zeros_like(Q)
        for plank in range(PLANKS):
            for action in range(3):
                obs, reward, terminated = move(plank, action, ferry_pay)
                future = 0.0 if terminated else best[obs]
                new[plank, action] = reward + gamma * (1 - c[plank, action]) * future
        if np.abs(new - Q).max() < 1e-12:
            return new
        Q = new


def plan_with_clock(length):
    """Best value and action with h steps left, h = 0 to length (gamma = 1)."""
    V, act = np.zeros((length + 1, PLANKS)), np.zeros((length + 1, PLANKS), int)
    for h in range(1, length + 1):
        for plank in range(PLANKS):
            q = []
            for action in range(3):
                obs, reward, terminated = move(plank, action)
                q.append(reward + (0.0 if terminated else V[h - 1, obs]))
            V[h, plank], act[h, plank] = max(q), int(np.argmax(q))
    return V, act


if __name__ == "__main__":
    print("best action values, planks 0 to 4 (left, stay, right)")
    print(exact_values().round(2))
    print("\nlimit  cut share  smaller gamma   load   board  learned at plank 4")
    for limit in (4, 6, 11, 12, 20, 50):
        Q, c = exact_values(limit), cut_share(limit)[4, STAY]
        choice = "load" if Q[4].argmax() == STAY else "board"
        print(f"{limit:5d} {c:10.3f} {GAMMA * (1 - c):14.3f} {Q[4, STAY]:6.1f} {Q[4, RIGHT]:7.1f}  {choice}")
    V, act = plan_with_clock(6)
    print("\nsteps left: value on planks 0 to 4")
    for h in range(1, 7):
        print(h, V[h].astype(int))
