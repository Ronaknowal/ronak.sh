"""Checks that do not depend on luck. Run: python test_off_policy.py"""
import numpy as np

import exact_bias
from off_policy_estimators import (doubly_robust, effective_sample_size, look_up, ordinary, per_decision, record_log,
                                   rough_guess, to_arrays, weighted, weighted_per_decision)
from pump_world import BETA, GOOD, MORNINGS, PI, RUN, SERVICE, WORN, PumpWorld, all_episodes, values

truth = float(values(PI)[1][0][GOOD])


def close(a, b, tolerance=1e-9):
    assert abs(a - b) < tolerance, (a, b)


# One episode by hand: run while good, service while worn, run while good again.
hand = [[(GOOD, RUN, 0.5, 4), (WORN, SERVICE, 0.25, -1), (GOOD, RUN, 0.5, 4)]]
reward, ratio = to_arrays(hand, PI)
assert np.allclose(ratio, [[1.6, 3, 1.6]])
close(ordinary(reward, ratio), 1.6 * 3 * 1.6 * 7)
close(weighted(reward, ratio), 7)
close(per_decision(reward, ratio), 1.6 * 4 + 1.6 * 3 * -1 + 1.6 * 3 * 1.6 * 4)
close(doubly_robust(reward, ratio, *look_up(hand, *rough_guess())), 13.8)
close(effective_sample_size(ratio), 1)

# The world: chances add to 1, and an episode ends by itself after three mornings.
episodes = all_episodes()
assert sum(c for c, *_ in episodes) == 1 and len(episodes) == 16
env = PumpWorld()
env.reset(seed=1)
for morning in range(1, MORNINGS + 1):
    (day, state), r, terminated, truncated, _ = env.step(SERVICE)
    assert (day, state, r, terminated, truncated) == (morning, GOOD, -1, morning == MORNINGS, False)

# Averages over all sixteen episodes, each weighted by its exact chance.
chance = np.array([float(c) for c, *_ in episodes])
as_log = [[(s, a, float(BETA[s][a]), r) for (s, a), r in zip(pairs, rewards)] for _, pairs, rewards, _ in episodes]
reward, ratio = to_arrays(as_log, PI)
one = lambda estimator, *more: np.array([estimator(reward[i:i + 1], ratio[i:i + 1], *(m[i:i + 1] for m in more)) for i in range(16)])
close(chance @ one(ordinary), truth)
close(chance @ one(per_decision), truth)
close(chance @ one(doubly_robust, *look_up(as_log, *rough_guess())), truth)
close(chance @ one(doubly_robust, *look_up(as_log, *values(PI))), truth)
nothing = np.zeros_like(reward)                     # a guess of zero turns doubly robust into per-decision
assert np.allclose(one(doubly_robust, nothing, nothing), one(per_decision))

# With the same policy on both sides every estimator is the plain average.
log = record_log(50, np.random.default_rng(3))
reward, ratio = to_arrays(log, BETA)
for estimator in (ordinary, weighted, per_decision, weighted_per_decision):
    close(estimator(reward, ratio), reward.sum(1).mean())
close(effective_sample_size(ratio), 50)

# The integral agrees with adding up all pairs.
close(exact_bias.weighted_exact(1)[0], 3.875, 1e-6)
print("all checks passed")
