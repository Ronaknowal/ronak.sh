"""Two copies of tabular Q-learning on the dock. They differ in one line:
what they do with the next value when a time limit cuts the episode."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
from collections import Counter

import numpy as np

from dock import Dock, TimeLimit, td_target, LETTER, PLANKS

STEPS, STEP_SIZE, RUNS, LIMIT = 20_000, 0.1, 100, 6


def learn(copy, limit, seed):
    env_seed, agent_seed = np.random.SeedSequence(seed).spawn(2)
    rng = np.random.default_rng(agent_seed)
    env = TimeLimit(Dock(), limit)
    Q = np.zeros((PLANKS + 1, 3))
    obs, _ = env.reset(seed=env_seed)
    for _ in range(STEPS):
        action = int(rng.integers(3))                 # explore at random
        next_obs, reward, terminated, truncated, _ = env.step(action)
        if copy == "keeps":
            no_future = terminated
        else:                                         # the faulty half line
            no_future = terminated or truncated
        target = td_target(reward, no_future, Q[next_obs].max())
        Q[obs, action] += STEP_SIZE * (target - Q[obs, action])
        obs = env.reset()[0] if terminated or truncated else next_obs
    return Q[:PLANKS]


if __name__ == "__main__":
    for copy in ("keeps", "stops"):
        tables = [learn(copy, LIMIT, (2026, seed)) for seed in range(RUNS)]
        at_pile = Counter(LETTER[Q[4].argmax()] for Q in tables)
        plans = Counter("".join(LETTER[a] for a in Q.argmax(1)) for Q in tables)
        print(f"{copy}: at the pile {dict(at_pile)}; commonest plans {plans.most_common(3)}")
        print("   mean learned values on plank 4 (left, stay, right):",
              np.mean([Q[4] for Q in tables], axis=0).round(1))
