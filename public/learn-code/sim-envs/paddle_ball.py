"""Paddle ball: a ball on a vertical line above a paddle that the agent moves.

State   ball height z (m), ball speed u (m/s), paddle height y (m). The ball has unit mass.
Action  the wanted paddle speed, -1 to 1 m/s, held for one control interval of 0.05 s.
Reward  1 - |z_top - 1| / 0.5, never below 0, where z_top is the height the ball would rise to.
Ending  truncated after 200 control steps (10 s), never terminated.
"""
import math
from functools import lru_cache

import numpy as np

G = 9.81                 # gravity, m/s^2
KEEP = 0.8               # share of the relative speed that a bounce keeps
CONTROL = 0.05           # control interval, s
LIMIT = 200              # control steps in an episode
LOWEST, HIGHEST = 0.0, 0.4


# ---------------------------------------------------------------- contact as a spring and damper

@lru_cache
def soft_contact(contact_time, keep=KEEP):
    """Stiffness k and damping c, tuned so that a 1 m drop really keeps `keep` of its speed."""
    k = (math.pi / contact_time) ** 2
    low, high = 0.0, math.sqrt(k)
    for _ in range(30 if keep < 1 else 0):
        c = (low + high) / 2
        low, high = (c, high) if speed_kept(k, c, contact_time) > keep else (low, c)
    return k, (low + high) / 2 if keep < 1 else 0.0


def speed_kept(k, c, contact_time, drop=1.0):
    """Bounce on a still paddle with 2,000 steps per contact; measure the speed that is left."""
    h, z, u = contact_time / 2000, 0.0, -math.sqrt(2 * G * drop)
    while not (z > 0 and u > 0):
        push = max(0.0, -k * z - c * u) if z < 0 else 0.0
        u += h * (push - G)
        z += h * u
    return math.sqrt((u * u + 2 * G * z) / (2 * G * drop))


def acceleration(z, u, y, paddle, k, c):
    sunk = y - z                                               # how deep the ball is in the paddle
    push = np.where(sunk > 0, np.maximum(0.0, k * sunk - c * (u - paddle)), 0.0)
    return push - G                                            # the spring may push, never pull


def spring_step(z, u, y, paddle, h, k, c, rule="speed first"):
    """One physics step of h seconds."""
    if rule == "speed first":
        u = u + h * acceleration(z, u, y, paddle, k, c)
        return z + h * u, u, y + h * paddle
    if rule == "move first":
        return z + h * u, u + h * acceleration(z, u, y, paddle, k, c), y + h * paddle
    slopes, dz, du, dy = [], 0.0, 0.0, 0.0                     # fourth-order Runge-Kutta
    for part in (0.5, 0.5, 1.0, None):
        slopes.append((u + du, acceleration(z + dz, u + du, y + dy, paddle, k, c)))
        if part:
            dz, du, dy = part * h * slopes[-1][0], part * h * slopes[-1][1], part * h * paddle
    mean = [(a + 2 * b + 2 * c_ + d) / 6 for a, b, c_, d in zip(*slopes)]
    return z + h * mean[0], u + h * mean[1], y + h * paddle


# ---------------------------------------------------------------- two treatments without a spring

def corrected_step(z, u, y, paddle, h):
    """If the gap would close during this step, replace the ball's speed at once."""
    u, y = u - h * G, y + h * paddle
    approach = paddle - u
    touch = (z + h * u < y) & (approach > 0)
    bounce = np.where(approach > 2 * G * h, KEEP, 0.0)         # a very slow touch does not bounce
    u = np.where(touch, paddle + bounce * approach, u)
    return np.maximum(z + h * u, y), u, y


def exact_motion(z, u, y, paddle, duration):
    """No physics step: jump from bounce to bounce with the quadratic formula."""
    gap, v, left = np.maximum(z - y, 0.0), u - paddle, np.full(np.shape(z), float(duration))
    moving = left > 0
    while moving.any():
        touching = gap <= 1e-12
        v = np.where(moving & touching & (v < 0), -KEEP * v, v)
        # after a bounce with speed v, all later bounces together last 2 v / (g (1 - KEEP))
        rests = moving & touching & (2 * v <= G * (1 - KEEP) * left)
        gap, v, left = np.where(rests, 0.0, gap), np.where(rests, 0.0, v), np.where(rests, 0.0, left)
        moving = left > 0
        fall = (v + np.sqrt(v * v + 2 * G * gap)) / G          # time until the next touch
        free = moving & (fall > left)
        lands = moving & ~free
        gap = np.where(free, gap + v * left - G * left**2 / 2, np.where(lands, 0.0, gap))
        v = np.where(free, v - G * left, np.where(lands, v - G * fall, v))
        left = np.where(free, 0.0, np.where(lands, left - fall, left))
        moving = left > 0
    y = y + paddle * duration
    return y + gap, v + paddle, y


class Physics:
    """Advances arrays of balls. contact: "exact", "corrected" or "spring"."""

    def __init__(self, contact="spring", h=0.001, contact_time=0.02, rule="speed first"):
        self.contact, self.h, self.rule = contact, h, rule
        self.k, self.c = soft_contact(contact_time) if contact == "spring" else (0.0, 0.0)

    def advance(self, z, u, y, paddle, duration=CONTROL):
        if self.contact == "exact":
            return exact_motion(z, u, y, paddle, duration)
        for _ in range(round(duration / self.h)):
            if self.contact == "corrected":
                z, u, y = corrected_step(z, u, y, paddle, self.h)
            else:
                z, u, y = spring_step(z, u, y, paddle, self.h, self.k, self.c, self.rule)
        return z, u, y


# ---------------------------------------------------------------- the environment

def paddle_speed(y, action, duration=CONTROL):
    """The speed that is used: the wanted one, cut so that the paddle ends between its stops."""
    return (np.clip(y + np.clip(action, -1, 1) * duration, LOWEST, HIGHEST) - y) / duration


def rise_height(z, u):
    return z + u * u / (2 * G)


def reward_for(z, u):
    return 1 - np.minimum(1, np.abs(rise_height(z, u) - 1) / 0.5)


def checked(action, shape):
    action = np.asarray(action, dtype=float)
    if action.shape != shape or not np.isfinite(action).all():
        raise ValueError(f"expected {shape} finite numbers, got {action!r}")
    return action


class PaddleBall:
    """One ball, plain Python numbers, contact by spring and damper."""

    def __init__(self, h=0.001, contact_time=0.02):
        self.h, self.steps_per_action = h, round(CONTROL / h)
        self.k, self.c = soft_contact(contact_time)
        self.random = np.random.default_rng()
        self.clock = LIMIT

    def reset(self, seed=None):
        if seed is not None:
            self.random = np.random.default_rng(seed)
        self.z, self.u, self.y, self.clock = float(self.random.uniform(0.6, 1.2)), 0.0, 0.0, 0
        return self.observation(), {}

    def observation(self):
        return np.array([self.z, self.u, self.y])

    def step(self, action):
        if self.clock >= LIMIT:
            raise RuntimeError("the episode is over: call reset()")
        paddle = float(paddle_speed(self.y, checked(action, ())))
        z, u, y, h, k, c = self.z, self.u, self.y, self.h, self.k, self.c
        for _ in range(self.steps_per_action):
            sunk = y - z
            push = max(0.0, k * sunk - c * (u - paddle)) if sunk > 0 else 0.0
            u = u + h * (push - G)
            z = z + h * u
            y = y + h * paddle
        self.z, self.u, self.y, self.clock = z, u, y, self.clock + 1
        return self.observation(), float(reward_for(z, u)), False, self.clock == LIMIT, {}

    def render(self):
        """A 64 x 64 grey picture, 32 pixels per metre, computed from z and y alone."""
        picture = np.zeros((64, 64), np.uint8)
        paddle_row, ball_row = 60 - round(32 * self.y), 60 - round(32 * min(max(self.z, 0), 1.75))
        picture[paddle_row:paddle_row + 2, 16:48] = 200
        picture[max(ball_row - 4, 0):ball_row, 30:34] = 255
        return picture


class PaddleBallBatch:
    """n balls in arrays. An episode that ends starts again at once; its last state is kept in info."""

    def __init__(self, n, physics=None):
        self.n, self.physics = n, physics or Physics()
        self.random = np.random.default_rng()

    def reset(self, seed=None):
        if seed is not None:
            self.random = np.random.default_rng(seed)
        self.z, self.u, self.y = self.random.uniform(0.6, 1.2, self.n), np.zeros(self.n), np.zeros(self.n)
        self.clock = np.zeros(self.n, dtype=int)
        return self.observation(), {}

    def observation(self):
        return np.stack([self.z, self.u, self.y], axis=1)

    def step(self, action):
        paddle = paddle_speed(self.y, checked(action, (self.n,)))
        self.z, self.u, self.y = self.physics.advance(self.z, self.u, self.y, paddle)
        self.clock += 1
        reward, truncated, info = reward_for(self.z, self.u), self.clock == LIMIT, {}
        if truncated.any():
            info["final_obs"] = self.observation()
            self.z = np.where(truncated, self.random.uniform(0.6, 1.2, self.n), self.z)
            self.u, self.y = np.where(truncated, 0.0, self.u), np.where(truncated, 0.0, self.y)
            self.clock[truncated] = 0
        return self.observation(), reward, np.zeros(self.n, dtype=bool), truncated, info
