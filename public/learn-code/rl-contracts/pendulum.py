"""Pendulum, written from Gymnasium's documented equations and constants.

This is our own program, not the library's "Pendulum-v1". A rod hangs from a
motor at one end. The motor is too weak to lift it in one go; the agent has to
swing it up and then hold it upright with little effort.

    env = Pendulum(limit=200)
    obs, info = env.reset(seed=0)
    obs, reward, terminated, truncated, info = env.step(torque)

torque:     one number from -2 to 2 (larger ones are clipped, as documented)
obs:        [cos(angle), sin(angle), angular speed]; angle 0 is upright
reward:     -(angle^2 + 0.1 speed^2 + 0.001 torque^2), from the state BEFORE the
            step, with the angle taken between -pi and pi
terminated: always False. This task never ends by itself.
truncated:  `limit` steps were played. The task would have gone on.

PendulumBatch plays many independent copies at once. It never resets by
itself: ask for the finished ones with reset(mask=...).
"""
import math

import numpy as np

GRAVITY, MASS, LENGTH, TICK = 10.0, 1.0, 1.0, 0.05
MAX_SPEED, MAX_TORQUE = 8.0, 2.0
START_ANGLE, START_SPEED = math.pi, 1.0      # each start is uniform within +- these
LIMIT = 200


def wrap(angle):
    """The same angle, written between -pi and pi."""
    return (angle + math.pi) % (2 * math.pi) - math.pi


def advance(state, torque):
    """One tick. Returns the new state and the reward of this step."""
    angle, speed = np.moveaxis(np.asarray(state, float), -1, 0)
    torque = np.clip(torque, -MAX_TORQUE, MAX_TORQUE)
    reward = -(wrap(angle) ** 2 + 0.1 * speed**2 + 0.001 * torque**2)
    push = 3 * GRAVITY / (2 * LENGTH) * np.sin(angle) + 3 / (MASS * LENGTH**2) * torque
    speed = np.clip(speed + push * TICK, -MAX_SPEED, MAX_SPEED)
    return np.stack([angle + speed * TICK, speed], axis=-1), reward   # new speed moves the angle


def observe(state):
    angle, speed = np.moveaxis(np.asarray(state), -1, 0)
    return np.stack([np.cos(angle), np.sin(angle), speed], axis=-1).astype(np.float32)


def check_limit(limit):
    if limit is not None and limit < 1:
        raise ValueError("limit must be at least 1, or None for no limit")
    return limit


class Pendulum:
    n_obs, n_actions = 3, 1                   # one continuous action

    def __init__(self, limit=LIMIT):
        self.limit, self.rng = check_limit(limit), np.random.default_rng()
        self.state, self.steps, self.playing = None, 0, False

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.state = self.rng.uniform([-START_ANGLE, -START_SPEED], [START_ANGLE, START_SPEED])
        self.steps, self.playing = 0, True
        return observe(self.state), {}

    def step(self, torque):
        if not self.playing:
            raise RuntimeError("call reset() before step(): no episode is running")
        torque = np.asarray(torque, float)
        if torque.size != 1 or not np.isfinite(torque).all():
            raise ValueError("torque must be one finite number")
        self.state, reward = advance(self.state, float(torque.reshape(())))
        self.steps += 1
        truncated = self.limit is not None and self.steps >= self.limit
        self.playing = not truncated
        return observe(self.state), float(reward), False, truncated, {}


class PendulumBatch:
    """`size` copies side by side. step() returns the TRUE last observation of a
    finished episode, so a value target can always be read from it."""
    n_obs, n_actions = 3, 1

    def __init__(self, size, limit=LIMIT):
        if size < 1:
            raise ValueError("size must be at least 1")
        self.size, self.limit, self.rng = size, check_limit(limit), np.random.default_rng()
        self.state = np.zeros((size, 2))
        self.steps = np.zeros(size, int)
        self.playing = np.zeros(size, bool)

    def reset(self, seed=None, mask=None):
        """Restart every copy, or only those where `mask` is true."""
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        mask = np.ones(self.size, bool) if mask is None else np.asarray(mask, bool)
        if mask.shape != (self.size,):
            raise ValueError(f"mask must have shape ({self.size},)")
        self.state[mask] = self.rng.uniform([-START_ANGLE, -START_SPEED],
                                            [START_ANGLE, START_SPEED], (int(mask.sum()), 2))
        self.steps[mask], self.playing[mask] = 0, True
        return observe(self.state), {}

    def step(self, torques):
        torques = np.asarray(torques, float)
        if torques.shape not in ((self.size,), (self.size, 1)) or not np.isfinite(torques).all():
            raise ValueError(f"torques must be {self.size} finite numbers")
        if not self.playing.all():
            raise RuntimeError("some episodes are over: reset(mask=...) them first")
        self.state, reward = advance(self.state, torques.reshape(self.size))
        self.steps += 1
        truncated = (np.zeros(self.size, bool) if self.limit is None
                     else self.steps >= self.limit)
        self.playing = ~truncated
        return observe(self.state), reward, np.zeros(self.size, bool), truncated, {}


def hand_rule(obs):
    """A strong simple rule: pump energy while low, balance when nearly upright."""
    cos, sin, speed = np.moveaxis(np.asarray(obs, float), -1, 0)
    angle = np.arctan2(sin, cos)
    energy = speed**2 / 6 + 5 * (cos - 1)     # 0 when it can just reach the top
    pump = np.where(energy < 0, MAX_TORQUE, -MAX_TORQUE) * np.where(speed >= 0, 1, -1)
    hold = np.clip(-(10 * angle + 2 * speed), -MAX_TORQUE, MAX_TORQUE)
    return np.where(np.abs(angle) < 0.35, hold, pump)


def play(policy, episodes, seed, limit=LIMIT):
    """Return of each of `episodes` episodes. policy(obs, rng) -> torques."""
    env_seed, agent_seed = np.random.SeedSequence(seed).spawn(2)
    env, rng = PendulumBatch(episodes, limit), np.random.default_rng(agent_seed)
    obs, _ = env.reset(seed=env_seed)
    total, over = np.zeros(episodes), False
    while not over:
        obs, reward, _, truncated, _ = env.step(policy(obs, rng))
        total += reward
        over = truncated.all()                # all copies stop on the same step
    return total


if __name__ == "__main__":
    rules = {"random torque": lambda obs, rng: rng.uniform(-2, 2, len(obs)),
             "no torque": lambda obs, rng: np.zeros(len(obs)),
             "hand rule": lambda obs, rng: hand_rule(obs)}
    for name, rule in rules.items():
        total = play(rule, episodes=1000, seed=11)
        print(f"{name:13s} mean return {total.mean():8.1f}   lowest {total.min():8.1f}"
              f"   highest {total.max():7.1f}")
