"""The night archive, one episode at a time.

A robot clerk reads the label on a parcel at the desk: small (0) or large (1).
It walks through a dark corridor. At the last step it stands before two doors.
The right door pays 1 for a small parcel and 2 for a large one. The wrong door pays 0.
"""
import numpy as np

STEPS = 8          # observations in one episode; the label is only in the first one


def observation(parcel, t, steps=STEPS):
    """Three numbers: label says small, label says large, standing at the doors."""
    obs = np.zeros(3, dtype=np.float32)
    if t == 0:
        obs[parcel] = 1.0
    if t == steps - 1:
        obs[2] = 1.0
    return obs


class Archive:
    """reset() and step() as in Gymnasium. The episode ends by itself, so truncated is never True."""

    def __init__(self, steps=STEPS):
        self.steps = steps
        self.over = True

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.parcel, self.t, self.over = int(self.rng.integers(2)), 0, False
        return observation(self.parcel, 0, self.steps), {"parcel": self.parcel}

    def step(self, action):
        if self.over:
            raise RuntimeError("the episode is over: call reset()")
        terminated = self.t == self.steps - 1
        reward = float(1 + self.parcel) if terminated and action == self.parcel else 0.0
        self.t += 1
        self.over = terminated
        obs = np.zeros(3, dtype=np.float32) if terminated else observation(self.parcel, self.t, self.steps)
        return obs, reward, terminated, False, {}
