"""The rope trail: a small invented walk whose exact values can be listed.

Morning 0, at the hut:   carry the rope (reward -2) or leave it (0).
Morning 1 .. days:       ridge (6 in sun, 0 in rain, equal chance) or valley (2).
Last morning, the river: with the rope 10; without it 10 or 0, equal chance.

A state is (morning, rope), with rope = 1 if it is in the pack.
Run this file to print the exact values and check them against step().
"""
from fractions import Fraction as F
from itertools import product

import numpy as np

CARRY = F(1, 4)        # chance that the policy carries the rope
RIDGE = F(1, 2)        # chance that it takes the ridge


def all_walks(days=3, carry=CARRY, ridge=RIDGE):
    """Yield (chance, rope, rewards) for every possible walk."""
    day_kinds = [(6, ridge / 2), (0, ridge / 2), (2, 1 - ridge)]
    for rope, rope_chance in ((1, carry), (0, 1 - carry)):
        rivers = [(10, F(1))] if rope else [(10, F(1, 2)), (0, F(1, 2))]
        for *trail, river in product(*[day_kinds] * days, rivers):
            chance = rope_chance * river[1]
            for _, c in trail:
                chance *= c
            yield chance, rope, [-2 if rope else 0] + [r for r, _ in trail] + [river[0]]


def exact_values(days=3, carry=CARRY, ridge=RIDGE, gamma=F(1)):
    """v[(morning, rope)] by backward recursion, and q at the hut as (leave, carry)."""
    one_day = 3 * ridge + 2 * (1 - ridge)      # the ridge pays 3 on average
    v = {}
    for rope, river in ((0, F(5)), (1, F(10))):
        value = v[days + 1, rope] = river
        for morning in range(days, 0, -1):
            value = v[morning, rope] = one_day + gamma * value
    q = (gamma * v[1, 0], -2 + gamma * v[1, 1])
    v[0, 0] = (1 - carry) * q[0] + carry * q[1]
    return v, q


def mean_and_variance(number, days=3, carry=CARRY):
    """Exact mean and variance of number(rope, rewards) over all walks."""
    rows = [(chance, number(rope, rewards)) for chance, rope, rewards in all_walks(days, carry)]
    mean = sum(chance * x for chance, x in rows)
    return mean, sum(chance * (x - mean) ** 2 for chance, x in rows)


class RopeTrail:
    """The same walk, one step at a time. A step limit can cut it from outside."""

    def __init__(self, days=3, step_limit=None):
        self.days, self.step_limit = days, step_limit
        self.rng, self.state = np.random.default_rng(), None

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.state, self.steps = (0, 0), 0
        return self.state, {}

    def step(self, action):
        """action is 1 for carry or ridge, 0 for leave or valley; the river ignores it."""
        if self.state is None:
            raise RuntimeError("the walk is over: call reset() first")
        if action not in (0, 1):
            raise ValueError("action must be 0 or 1")
        morning, rope = self.state
        lucky = self.rng.random() < 0.5
        if morning == 0:
            rope, reward = action, -2.0 * action
        elif morning <= self.days:
            reward = (6.0 if lucky else 0.0) if action else 2.0
        else:
            reward = 10.0 if rope or lucky else 0.0
        self.steps += 1
        terminated = morning == self.days + 1
        truncated = self.steps == self.step_limit      # both may be true: terminated decides
        observation = (morning + 1, rope)
        self.state = None if terminated or truncated else observation
        return observation, reward, terminated, truncated, {}


if __name__ == "__main__":
    v, q = exact_values()
    walks = list(all_walks())
    print(len(walks), "different walks, chances add up to", sum(w[0] for w in walks))
    print("morning      1     2     3  river")
    for rope, name in ((1, "with rope"), (0, "without  ")):
        print(name, *(f"{float(v[m, rope]):5.1f}" for m in range(1, 5)))
    print(f"at the hut: carry {float(q[1])}, leave {float(q[0])}, value {float(v[0, 0])}")
    assert mean_and_variance(lambda rope, rewards: sum(rewards))[0] == v[0, 0]

    env, policy, totals = RopeTrail(), np.random.default_rng(1), []
    env.reset(seed=0)
    for _ in range(40_000):
        (morning, _), _ = env.reset()
        total, over = 0.0, False
        while not over:
            action = int(policy.random() < (0.25 if morning == 0 else 0.5))
            (morning, _), reward, terminated, truncated, _ = env.step(action)
            total, over = total + reward, terminated or truncated
        totals.append(total)
    print(f"mean of 40,000 simulated walks: {np.mean(totals):.2f}")
