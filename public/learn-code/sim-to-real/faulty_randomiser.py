"""Practice 6: this class should give every episode its own machine. It contains four faults."""
import numpy as np


class RandomSlide:
    def __init__(self, seed=0):
        self.rng = np.random.default_rng(seed)
        self.under_way = [0.0, 0.0]                  # the machine is two steps late

    def reset(self):
        self.strength = self.rng.uniform(0.5, 2.0)
        self.distance = self.rng.uniform(8, 30)
        self.last_push, self.t = 0.0, 0
        return self.observe(), {}

    def observe(self):
        look = self.distance + 0.1 * self.rng.standard_normal()
        return np.array([look, self.last_push, self.strength, 1 - self.t / 40])

    def step(self, action):
        self.strength = self.rng.uniform(0.5, 2.0)   # another machine
        self.under_way.append(float(action))
        self.distance -= 4 * self.strength * self.under_way.pop(0)
        self.last_push = float(np.clip(action, -1, 1))
        self.t += 1
        reward = -abs(self.distance)
        return self.observe(), reward, self.t == 40, False, {}
