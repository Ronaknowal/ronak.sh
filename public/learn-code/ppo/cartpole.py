"""CartPole, written from Gymnasium's documented equations and constants.

This is our own program, not the library's "CartPole-v1". A pole stands on a
cart; the agent pushes the cart left (0) or right (1) to keep the pole up.

    env = CartPole(limit=500)
    obs, info = env.reset(seed=0)
    obs, reward, terminated, truncated, info = env.step(action)

terminated: the pole or the cart left its bounds. The task is over.
truncated:  `limit` steps were played. The task would have gone on.
obs:        [cart position, cart speed, pole angle, pole angular speed]

CartPoleBatch plays many independent copies at once. It never resets by
itself: ask for the finished ones with reset(mask=...).
"""
import math

import numpy as np

GRAVITY, CART_MASS, POLE_MASS = 9.8, 1.0, 0.1
HALF_LENGTH = 0.5                 # half the pole's length, in metres
PUSH, TICK = 10.0, 0.02           # newtons, seconds
MAX_POSITION = 2.4                # metres
MAX_ANGLE = 12 * 2 * math.pi / 360
START = 0.05                      # every number starts uniformly within +-0.05
TOTAL_MASS = CART_MASS + POLE_MASS
LIMIT = 500


def advance(state, action):
    """One tick of the physics. `state` has four numbers in its last axis."""
    x, x_speed, angle, spin = np.moveaxis(np.asarray(state, float), -1, 0)
    force = np.where(np.asarray(action) == 1, PUSH, -PUSH)
    sin, cos = np.sin(angle), np.cos(angle)
    pull = (force + POLE_MASS * HALF_LENGTH * spin**2 * sin) / TOTAL_MASS
    spin_change = (GRAVITY * sin - cos * pull) / (
        HALF_LENGTH * (4 / 3 - POLE_MASS * cos**2 / TOTAL_MASS))
    speed_change = pull - POLE_MASS * HALF_LENGTH * spin_change * cos / TOTAL_MASS
    # all four updates read the old values, as in the documented default
    return np.stack([x + TICK * x_speed, x_speed + TICK * speed_change,
                     angle + TICK * spin, spin + TICK * spin_change], axis=-1)


def fallen(state):
    state = np.asarray(state)
    return (np.abs(state[..., 0]) > MAX_POSITION) | (np.abs(state[..., 2]) > MAX_ANGLE)


class CartPole:
    n_obs, n_actions = 4, 2

    def __init__(self, limit=LIMIT):
        if limit is not None and limit < 1:
            raise ValueError("limit must be at least 1, or None for no limit")
        self.limit, self.rng = limit, np.random.default_rng()
        self.state, self.steps, self.playing = None, 0, False

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.state = self.rng.uniform(-START, START, 4)
        self.steps, self.playing = 0, True
        return self.state.astype(np.float32), {}

    def step(self, action):
        if not self.playing:
            raise RuntimeError("call reset() before step(): no episode is running")
        if action not in (0, 1):
            raise ValueError(f"action must be 0 or 1, got {action!r}")
        self.state = advance(self.state, action)
        self.steps += 1
        terminated = bool(fallen(self.state))
        truncated = self.limit is not None and self.steps >= self.limit
        self.playing = not (terminated or truncated)
        return self.state.astype(np.float32), 1.0, terminated, truncated, {}


class CartPoleBatch:
    """`size` copies side by side. step() returns the TRUE last observation of a
    finished episode, so a value target can always be read from it."""
    n_obs, n_actions = 4, 2

    def __init__(self, size, limit=LIMIT):
        if size < 1:
            raise ValueError("size must be at least 1")
        if limit is not None and limit < 1:
            raise ValueError("limit must be at least 1, or None for no limit")
        self.size, self.limit, self.rng = size, limit, np.random.default_rng()
        self.state = np.zeros((size, 4))
        self.steps = np.zeros(size, int)
        self.playing = np.zeros(size, bool)

    def reset(self, seed=None, mask=None):
        """Restart every copy, or only those where `mask` is true."""
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        mask = np.ones(self.size, bool) if mask is None else np.asarray(mask, bool)
        if mask.shape != (self.size,):
            raise ValueError(f"mask must have shape ({self.size},)")
        self.state[mask] = self.rng.uniform(-START, START, (int(mask.sum()), 4))
        self.steps[mask], self.playing[mask] = 0, True
        return self.state.astype(np.float32), {}

    def step(self, actions):
        actions = np.asarray(actions)
        if actions.shape != (self.size,) or not np.isin(actions, (0, 1)).all():
            raise ValueError(f"actions must be {self.size} numbers, each 0 or 1")
        if not self.playing.all():
            raise RuntimeError("some episodes are over: reset(mask=...) them first")
        self.state = advance(self.state, actions)
        self.steps += 1
        terminated = fallen(self.state)
        truncated = (np.zeros(self.size, bool) if self.limit is None
                     else self.steps >= self.limit)
        self.playing = ~(terminated | truncated)
        return (self.state.astype(np.float32), np.ones(self.size),
                terminated, truncated, {})


def hand_rule(obs):
    """A simple strong rule: push towards the side the pole is falling to."""
    obs = np.asarray(obs)
    lean = obs[..., 2] + 0.3 * obs[..., 3] + 0.02 * obs[..., 0] + 0.05 * obs[..., 1]
    return (lean > 0).astype(int)


def play(policy, episodes, seed, limit=LIMIT):
    """Return and way of ending for `episodes` episodes. policy(obs, rng) -> actions."""
    env_seed, agent_seed = np.random.SeedSequence(seed).spawn(2)
    env, rng = CartPoleBatch(episodes, limit), np.random.default_rng(agent_seed)
    obs, _ = env.reset(seed=env_seed)
    total, open_ = np.zeros(episodes), np.ones(episodes, bool)
    ended = np.zeros(episodes, bool)
    while open_.any():
        obs, reward, terminated, truncated, _ = env.step(policy(obs, rng))
        total += reward * open_
        ended |= terminated & open_
        over = terminated | truncated
        open_ &= ~over
        if over.any() and open_.any():
            obs, _ = env.reset(mask=over)      # keeps the batch full; not counted
    return total, ended


if __name__ == "__main__":
    rules = {"random moves": lambda obs, rng: rng.integers(2, size=len(obs)),
             "hand rule": lambda obs, rng: hand_rule(obs)}
    for name, rule in rules.items():
        total, ended = play(rule, episodes=1000, seed=11)
        print(f"{name:13s} mean return {total.mean():6.1f}   lowest {total.min():.0f}"
              f"   highest {total.max():.0f}   terminated {ended.sum()} of 1000")
