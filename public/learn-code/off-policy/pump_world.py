"""The pump log: three mornings, two states, two actions. Every answer is exact."""
from fractions import Fraction as F

import numpy as np

GOOD, WORN = 0, 1
RUN, SERVICE = 0, 1
STATE, ACTION = ("good", "worn"), ("run", "service")
MORNINGS = 3

REWARD = {(GOOD, RUN): 4, (GOOD, SERVICE): -1, (WORN, RUN): 1, (WORN, SERVICE): -1}
NEXT = {  # chance of each next state
    (GOOD, RUN): {GOOD: F(1, 2), WORN: F(1, 2)},
    (GOOD, SERVICE): {GOOD: F(1)},
    (WORN, RUN): {WORN: F(1)},
    (WORN, SERVICE): {GOOD: F(1)},
}
BETA = [[F(1, 2), F(1, 2)], [F(3, 4), F(1, 4)]]  # beta[state][action]: the policy that made the log
PI = [[F(4, 5), F(1, 5)], [F(1, 4), F(3, 4)]]    # pi[state][action]: the policy we ask about
TO_GOOD = {pair: float(chances.get(GOOD, 0)) for pair, chances in NEXT.items()}


class PumpWorld:
    """One episode is three mornings. An observation is (morning, state)."""

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.morning, self.state = 0, GOOD
        return (self.morning, self.state), {}

    def step(self, action):
        reward = REWARD[self.state, action]
        self.state = GOOD if self.rng.random() < TO_GOOD[self.state, action] else WORN
        self.morning += 1
        terminated = self.morning == MORNINGS  # the task itself ends here
        truncated = False                      # nothing outside the task cuts it short
        return (self.morning, self.state), reward, terminated, truncated, {}


def values(policy, best=False):
    """Exact Q[morning][state, action] and V[morning][state], from the last morning backwards."""
    V = [None] * MORNINGS + [{GOOD: F(0), WORN: F(0)}]
    Q = [None] * MORNINGS
    for t in reversed(range(MORNINGS)):
        Q[t] = {sa: REWARD[sa] + sum(p * V[t + 1][s] for s, p in NEXT[sa].items()) for sa in REWARD}
        if best:
            V[t] = {s: max(Q[t][s, RUN], Q[t][s, SERVICE]) for s in (GOOD, WORN)}
        else:
            V[t] = {s: sum(policy[s][a] * Q[t][s, a] for a in (RUN, SERVICE)) for s in (GOOD, WORN)}
    return Q, V


def all_episodes(beta=BETA, pi=PI):
    """Every episode beta can produce: (chance, visited pairs, rewards, ratio of each step)."""
    found = []

    def walk(state, chance, pairs, rewards, ratios):
        if len(pairs) == MORNINGS:
            found.append((chance, pairs, rewards, ratios))
            return
        for a in (RUN, SERVICE):
            if beta[state][a] == 0:
                continue
            last = len(pairs) == MORNINGS - 1  # what the pump looks like afterwards no longer matters
            for s2, p in ({state: F(1)} if last else NEXT[state, a]).items():
                walk(s2, chance * beta[state][a] * p, pairs + [(state, a)],
                     rewards + [REWARD[state, a]], ratios + [pi[state][a] / beta[state][a]])

    walk(GOOD, F(1), [], [], [])
    return found


if __name__ == "__main__":
    print("value of beta, which made the log:", float(values(BETA)[1][0][GOOD]))
    print("value of pi, which we ask about :", float(values(PI)[1][0][GOOD]))
    print()
    print("episode (state:action)                 return  chance beta  chance pi    W")
    rows = [(np.prod(ratios), chance, pairs, sum(rewards)) for chance, pairs, rewards, ratios in all_episodes()]
    for W, chance, pairs, G in sorted(rows, key=lambda row: -row[0]):
        path = " ".join(f"{STATE[s]}:{ACTION[a]}" for s, a in pairs)
        print(f"{path:<40}{G:>4}{float(chance):>12.4f}{float(chance * W):>12.4f}{float(W):>8.3f}")
    print()
    print("chances under beta add to", sum(r[1] for r in rows), "and under pi to", sum(r[1] * r[0] for r in rows))
    print("average of G     over the log:", float(sum(c * G for W, c, _, G in rows)))
    print("average of W * G over the log:", float(sum(c * W * G for W, c, _, G in rows)))
