"""The ski run: snow and ice, ride with care or fast. Everything about it can be computed.

    snow, care: +1, stays on snow.          ice, care: 0, back on the snow.
    snow, fast: +3, ice with chance 0.2.    ice, fast: -2 (a fall), still on the ice.

The run never ends; gamma is 0.9 and every skier starts on snow.
A policy is given by two numbers: the chance of riding fast on snow and on ice.
"""
import numpy as np

SNOW, ICE = 0, 1
CARE, FAST = 0, 1
GAMMA = 0.9
REWARD = np.array([[1.0, 3.0], [0.0, -2.0]])          # REWARD[state, action]
TO_ICE = np.array([[0.0, 0.2], [0.0, 1.0]])           # chance that the next state is ice


class SkiRun:
    """The same world as an environment: reset() and step(), as in Gymnasium."""
    def __init__(self, seed=None):
        self.rng, self.state = np.random.default_rng(seed), SNOW

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.state = SNOW
        return self.state, {}

    def step(self, action):
        reward = REWARD[self.state, action]
        self.state = int(self.rng.random() < TO_ICE[self.state, action])
        return self.state, reward, False, False, {}   # it never ends and is never cut


def chances(fast_on_snow, fast_on_ice):
    fast = np.array([fast_on_snow, fast_on_ice], float)
    return np.stack([1 - fast, fast], axis=1)         # chances[state, action]


def exact(fast_on_snow, fast_on_ice=None):
    """Returns v, the advantage table A and the expected visits d of a policy.

    d[s] adds up gamma^t times the chance of being in s at step t: 10 in total."""
    pi = chances(fast_on_snow, fast_on_snow if fast_on_ice is None else fast_on_ice)
    ice = (pi * TO_ICE).sum(1)
    P = np.stack([1 - ice, ice], axis=1)              # P[state, next state]
    v = np.linalg.solve(np.eye(2) - GAMMA * P, (pi * REWARD).sum(1))
    q = REWARD + GAMMA * ((1 - TO_ICE) * v[SNOW] + TO_ICE * v[ICE])
    d = np.linalg.solve(np.eye(2) - GAMMA * P.T, [1.0, 0.0])
    return v, q - v[:, None], d


def J(fast_on_snow, fast_on_ice=None):
    """The return a skier can expect from the start."""
    return exact(fast_on_snow, fast_on_ice)[0][SNOW]


def chance(theta):
    return 1 / (1 + np.exp(-theta))


def logit(p):
    return np.log(p / (1 - p))


def kl(old, new):
    """KL(old || new) for two chances of riding fast."""
    return old * np.log(old / new) + (1 - old) * np.log((1 - old) / (1 - new))


def slope(p):
    """Slope of J in theta, when the chance p = chance(theta) is used in both states."""
    _, A, d = exact(p)
    return p * (1 - p) * d @ (A[:, FAST] - A[:, CARE])


if __name__ == "__main__":
    v, A, d = exact(0.2)
    print("A skier who rides fast one time in five:")
    print(f"  value      snow {v[SNOW]:.3f}   ice {v[ICE]:.3f}")
    print(f"  advantage  snow, care {A[SNOW, CARE]:+.3f}   snow, fast {A[SNOW, FAST]:+.3f}")
    print(f"             ice, care  {A[ICE, CARE]:+.3f}   ice, fast  {A[ICE, FAST]:+.3f}")
    print(f"  visits     snow {d[SNOW]:.3f}   ice {d[ICE]:.3f}")
    print("Return for other habits:")
    print("  " + "   ".join(f"{p:g}: {J(p):.2f}" for p in (0.02, 0.2, 0.4, 0.518, 0.6, 0.8, 0.9, 1)))
    env, total = SkiRun(), []
    for run in range(4000):                           # the same number by riding
        state, _ = env.reset(seed=run)
        ret = 0.0
        for t in range(150):                          # 0.9^150 is below 0.0000002
            state, reward, *_ = env.step(int(env.rng.random() < 0.2))
            ret += GAMMA**t * reward
        total.append(ret)
    print(f"Average of 4,000 rides at 0.2: {np.mean(total):.2f}, give or take {np.std(total) / 4000**0.5:.2f}")
