"""Two swing bridges, one of them open, and a lamp in the fog.

The world of the lesson as numbers (P, Z) and as an environment with reset and step.
Hidden: which bridge is open. Seen: a flash, fog, the road, or the river.
"""
import numpy as np

NORTH, SOUTH = 0, 1                                   # the hidden state: the open bridge
FLASH_N, FLASH_S, FOG, ROAD, RIVER = range(5)         # observations
WAIT, RIDE, GO_NORTH, GO_SOUTH = range(4)             # acts
OBS_NAMES = ["north", "south", "fog", "road", "river"]

SWAP = 0.05                                           # the bridges swap after a step
P = np.array([[1 - SWAP, SWAP], [SWAP, 1 - SWAP]])    # P[s, s']
Z = np.array([[0.45, 0.15, 0.40],                     # Z[s', o]: chance of a reading, north open
              [0.15, 0.45, 0.40]])                    #                               south open
START = np.array([0.5, 0.5])
PRIZE, COST, LOOKS = 30.0, 1.0, 8                     # +30 or -30 at the river, -1 per step


class Bridges:
    """road = 0: the lamp stands at the river. road = 3: three steps before it."""

    def __init__(self, road=0):
        self.road, self.place = road, None

    def legal(self):
        if self.place == "lamp":
            leave = [RIDE] if self.road else [GO_NORTH, GO_SOUTH]
            return ([WAIT] if self.looks < LOOKS else []) + leave
        if self.place == "road":
            return [RIDE]
        if self.place == "river":
            return [GO_NORTH, GO_SOUTH]
        return []                                     # before reset, or after the end

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.open = int(self.rng.choice(2, p=START))
        self.place, self.looks, self.walked = "lamp", 0, 0
        return self._look(), {"open": self.open}      # info is for tests, never for a policy

    def step(self, action):
        if action not in self.legal():
            raise ValueError(f"act {action!r} is not allowed here; allowed: {self.legal()}")
        if action in (GO_NORTH, GO_SOUTH):
            right = (action == GO_NORTH) == (self.open == NORTH)
            self.place = None
            return RIVER, PRIZE if right else -PRIZE, True, False, {"open": self.open}
        self.open = int(self.rng.choice(2, p=P[self.open]))
        if action == WAIT:
            obs = self._look()
        else:
            self.walked += 1
            self.place = "river" if self.walked == self.road else "road"
            obs = RIVER if self.place == "river" else ROAD
        return obs, -COST, False, False, {"open": self.open}

    def _look(self):
        self.looks += 1
        return int(self.rng.choice(3, p=Z[self.open]))


if __name__ == "__main__":
    env = Bridges(road=3)
    obs, info = env.reset(seed=4)
    total, line = 0.0, [OBS_NAMES[obs]]
    for action in [WAIT, WAIT, RIDE, RIDE, RIDE, GO_NORTH]:
        obs, reward, terminated, truncated, info = env.step(action)
        total += reward
        line.append("end" if terminated else OBS_NAMES[obs])
    print("seen:  ", ", ".join(line))
    print("return:", total)
