"""Two corridors that look the same: a small world with exact answers.

    west end - west corridor - middle room - east corridor - east end
                                    |
                                  dock (the episode ends)

Every move costs 1. The camera shows the same picture in both corridors, so a
policy without memory has one number: p, the chance of going east there. In the
middle room and at the two ends only one move is possible.

    env = Corridors()
    obs, info = env.reset(seed=0)
    obs, reward, terminated, truncated, info = env.step(action)     # 0 west, 1 east
"""
import math

import numpy as np

WEST_END, WEST, MIDDLE, EAST, EAST_END = range(5)
CORRIDOR, ROOM, END_WALL = "corridor", "middle room", "end wall"
SEEN = {WEST_END: END_WALL, WEST: CORRIDOR, MIDDLE: ROOM, EAST: CORRIDOR, EAST_END: END_WALL}
WEST_SHARE = 0.8                       # share of episodes that start in the west corridor


class Corridors:
    def __init__(self, limit=200, west_share=WEST_SHARE):
        self.limit, self.west_share = limit, west_share
        self.rng = np.random.default_rng()
        self.place, self.steps, self.playing = None, 0, False

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.place = WEST if self.rng.random() < self.west_share else EAST
        self.steps, self.playing = 0, True
        return SEEN[self.place], {}

    def step(self, action):
        if not self.playing:
            raise RuntimeError("call reset() before step()")
        if action not in (0, 1):
            raise ValueError(f"action must be 0 (west) or 1 (east), got {action!r}")
        terminated = self.place == MIDDLE          # the only move there leads to the dock
        if self.place == WEST_END:
            self.place = WEST
        elif self.place == EAST_END:
            self.place = EAST
        elif not terminated:
            self.place += 1 if action == 1 else -1
        self.steps += 1
        truncated = self.steps >= self.limit
        self.playing = not (terminated or truncated)
        return SEEN[self.place], -1.0, terminated, truncated, {}


def exact(p, gamma=1.0, west_share=WEST_SHARE):
    """Values, visits d_pi, J and both update directions for theta = log(p / (1 - p))."""
    right = np.array([p, 1 - p])                   # chance of the right way: west, east
    start = np.array([west_share, 1 - west_share])
    again = 1 - gamma**2 * (1 - right)             # a wrong turn costs two moves
    v = -(1 + gamma) / again
    q_right = np.full(2, -(1 + gamma))
    q_wrong = -(1 + gamma) + gamma**2 * v
    visits = start / again                         # step t counts gamma^t
    plain_visits = start / right                   # every step counts 1
    side = np.array([1.0, -1.0])                   # east is right in the west, wrong in the east
    push = p * (1 - p) * side * (q_right - q_wrong)
    return {"v": v, "q_right": q_right, "q_wrong": q_wrong, "visits": visits,
            "J": float(start @ v), "gradient": float(visits @ push),
            "without": float(plain_visits @ push)}


def settles(key, gamma, west_share=WEST_SHARE):
    """Where a climb that follows `key` ('gradient' or 'without') comes to rest."""
    low, high = 1e-9, 1 - 1e-9
    if exact(high, gamma, west_share)[key] > 0:
        return 1.0                                 # still pushed east at the edge
    for _ in range(200):
        mid = (low + high) / 2
        low, high = (mid, high) if exact(mid, gamma, west_share)[key] > 0 else (low, mid)
    return (low + high) / 2


def spread(weight, p=0.5, west_share=WEST_SHARE, longest=3000):
    """Mean and standard deviation of the gradient estimate from ONE episode (gamma 1).

    An episode is k wrong turns and then a right one, so we can add up every k.
    """
    mean = square = 0.0
    v = {"west": -2 / p, "east": -2 / (1 - p)}
    for side, share, right in (("west", west_share, p), ("east", 1 - west_share, 1 - p)):
        up = 1 - p if side == "west" else -p       # score of the right turn
        down = -p if side == "west" else 1 - p     # score of a wrong turn
        for k in range(longest):
            chance = share * (1 - right) ** k * right
            if chance < 1e-300:
                break
            scores = [down] * k + [up]
            togo = [-2.0 * (k + 1 - i) for i in range(k + 1)]
            if weight == "whole return":
                estimate = togo[0] * sum(scores)
            elif weight == "reward to go":
                estimate = sum(map(math.prod, zip(scores, togo)))
            elif weight == "reward to go - v":
                estimate = sum(s * (g - v[side]) for s, g in zip(scores, togo))
            elif weight == "one-step target - v":  # two moves, then v again; or the dock
                estimate = k * down * -2.0 + up * (-2.0 - v[side])
            else:
                raise ValueError(weight)
            mean += chance * estimate
            square += chance * estimate**2
    return mean, math.sqrt(square - mean**2)


if __name__ == "__main__":
    print("gamma 1: chance of going east, cost, slope")
    for p in (0.5, 0.6, 2 / 3, 0.8, 0.9):
        e = exact(p)
        print(f"  p {p:.3f}   J {e['J']:7.3f}   dJ/dtheta {e['gradient']:7.3f}")
    print("\nmostly east, sometimes a random corridor move (epsilon-greedy)")
    for eps in (0.1, 0.2, 0.3):
        print(f"  epsilon {eps}: p {1 - eps / 2:.2f}, J {exact(1 - eps / 2)['J']:7.2f}")
    print("\ngradient estimate from one episode, p = 0.5 (exact sums)")
    for weight in ("whole return", "reward to go", "reward to go - v", "one-step target - v"):
        mean, sd = spread(weight)
        print(f"  {weight:20s}  average {mean:5.3f}   spread {sd:5.2f}")
    print("\ngamma   settles with gamma^t   without   J(gamma) at each    plain J at each")
    for gamma in (1.0, 0.99, 0.95, 0.9):
        a, b = settles("gradient", gamma), settles("without", gamma)
        print(f"{gamma:5.2f}   {a:20.3f}   {b:7.3f}   {exact(a, gamma)['J']:.3f}  {exact(b, gamma)['J']:.3f}"
              f"      {exact(a)['J']:.3f}  {exact(b)['J']:.3f}")
