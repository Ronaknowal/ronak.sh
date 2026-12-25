"""The harbour crane: six lifts, a load that may swing, pallets as reward and knocks as cost.

Crane      the world as an environment (reset, step), one shift at a time
table(...) the same world as arrays: next-state chances, pallets, mean knocks
Everything about the crane is invented.
"""
import numpy as np

LIFTS = 6
WAIT, SLOW, FAST = 0, 1, 2
STEADY, SWINGING = 0, 1
PALLETS = np.array([0.0, 1.0, 3.0])
KNOCK = np.array([0.1, 0.3, 0.6])        # chance of a knock, only while swinging
CALM_DOWN = np.array([0.6, 0.3, 0.0])    # chance that a swinging load becomes steady
JAM = np.array([0.0, 0.0, 0.2])          # chance that the hook jams, only while swinging
JAM_COST = 3.0


class Crane:
    """Observation: (lifts left, load). Reward: pallets. info["cost"]: knocks, plus 3 for a jam."""

    def __init__(self, start_swing=0.5):
        self.start_swing = start_swing

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.left, self.load = LIFTS, STEADY
        return (self.left, self.load), {}

    def step(self, action):
        if self.left == 0:
            raise RuntimeError("the shift is over: call reset()")
        if action not in (WAIT, SLOW, FAST):
            raise ValueError("action must be 0, 1 or 2")
        reward, cost, jam = PALLETS[action], 0.0, False
        if self.load == SWINGING:
            cost += float(self.rng.random() < KNOCK[action])
            jam = self.rng.random() < JAM[action]
            if jam:
                cost += JAM_COST
            elif self.rng.random() < CALM_DOWN[action]:
                self.load = STEADY
        elif action == FAST and self.rng.random() < self.start_swing:
            self.load = SWINGING
        self.left = 0 if jam else self.left - 1
        # The ship leaves after six lifts: that belongs to the task, so it is a true ending.
        terminated = self.left == 0
        return (self.left, self.load), float(reward), terminated, False, {"cost": cost, "jam": jam}


def table(start_swing=0.5, jam_cost=JAM_COST, pay=1.0):
    """P[load, action, next load] (the missing share is a jam), reward[load, action], cost[load, action]."""
    P = np.zeros((2, 3, 2))
    P[STEADY, :, STEADY] = [1, 1, 1 - start_swing]
    P[STEADY, :, SWINGING] = [0, 0, start_swing]
    P[SWINGING, :, STEADY] = (1 - JAM) * CALM_DOWN
    P[SWINGING, :, SWINGING] = (1 - JAM) * (1 - CALM_DOWN)
    reward = pay * np.vstack([PALLETS, PALLETS])
    cost = np.vstack([np.zeros(3), KNOCK + JAM * jam_cost])
    return P, reward, cost


def value(P, amount, pi, gamma=1.0):
    """Expected sum of `amount` over a shift. pi[h-1, load, action] is used with h lifts left."""
    v = np.zeros(2)
    for h in range(LIFTS):
        v = (pi[h] * (amount + gamma * P @ v)).sum(1)
    return v[STEADY]


def best_for_charge(P, reward, cost, charge):
    """Best policy for reward - charge * cost, planned backwards. Ties go to the lower cost."""
    v, v_cost, pi = np.zeros(2), np.zeros(2), np.zeros((LIFTS, 2, 3))
    for h in range(LIFTS):
        q = reward - charge * cost + P @ v
        q_cost = cost + P @ v_cost
        for load in range(2):
            ties = np.flatnonzero(q[load] > q[load].max() - 1e-10)
            a = ties[np.argmin(q_cost[load, ties])]
            pi[h, load, a] = 1
        v, v_cost = (pi[h] * q).sum(1), (pi[h] * q_cost).sum(1)
    return pi
