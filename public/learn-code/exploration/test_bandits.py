"""Checks of the rules and the worlds: python test_bandits.py    (about 20 seconds)"""
import numpy as np
from bandits import *
from changes import ucb_totals_faded
from delays import counting_bonus
from junctions import Junctions, episodes_to_prize, plan

rng = np.random.default_rng(5)
on_time, pulls = np.array([2.0, 6, 3]), np.array([4.0, 10, 6])

# chances of epsilon-greedy, one best arm and two tied arms
many, many_n = np.tile(on_time, (200000, 1)), np.tile(pulls, (200000, 1))
share = np.bincount(epsilon_greedy(many, many_n, 20, rng, 0.3)) / 200000
assert np.allclose(share, [0.1, 0.8, 0.1], atol=0.005), share
tied = np.tile([1.0, 1, 0, 0], (200000, 1))
share = np.bincount(epsilon_greedy(tied, np.full((200000, 4), 2.0), 8, rng, 0.2)) / 200000
assert np.allclose(share, [0.45, 0.45, 0.05, 0.05], atol=0.005), share

# an arm never tried comes first for every rule built on averages
fresh, fresh_n = np.array([0.0, 5, 5]), np.array([0.0, 5, 5])
for choose, setting in ((epsilon_greedy, 0.0), (ucb, UCB1), (ucb1_tuned, None)):
    assert choose(fresh, fresh_n, 10, rng, setting) == 0

# the bonus solves exp(-2 n u^2) = t^-4
u = ucb_totals(on_time, pulls, 20) - averages(on_time, pulls)
assert np.allclose(np.exp(-2 * pulls * u ** 2), 20.0 ** -4)

# Thompson sampling chooses with the chance that an arm is best
share = np.bincount(thompson(many, many_n, 20, rng)) / 200000
assert np.allclose(share, chance_best([3, 7, 4], [3, 5, 4]), atol=0.005), share

# regret is the sum of gap times pulls; the n-th try of an arm is the same for every rule
q = np.tile(Q_TRUE, (50, 1)); tables = reward_tables(q, 400, rng)
for choose, setting in ((random_choice, None), (optimistic, 2), (decaying_epsilon, 5), (thompson, (1, 1))):
    s = play(choose, setting, q, tables, rng)
    assert (s["pulls"].sum(1) == 400).all() and np.allclose(s["regret"], s["pulls"] @ (0.7 - Q_TRUE))
    assert s["on_time"][7, 2] == tables[7, 2, : int(s["pulls"][7, 2])].sum()

# with nothing waiting, counting the waiting pulls changes nothing; keep = 1 with all counts gives the same bonus
assert counting_bonus(on_time[None], pulls[None], pulls[None], 20, rng, 0.5) == ucb(on_time[None], pulls[None], 20, rng, 0.5)
assert np.allclose(ucb_totals_faded(on_time[None], pulls[None]), ucb_totals(on_time[None], pulls[None], 20, 0.5))

# the junctions: a hand-traced episode, the ending, and the planned values
env = Junctions(3)
assert env.reset(seed=0) == (0, {})
assert env.step(1) == (1, -0.01, False, False, {}) and env.step(1) == (2, -0.01, False, False, {})
at, reward, terminated, truncated, _ = env.step(1)
assert at == 3 and abs(reward - 0.99) < 1e-12 and terminated and not truncated
env.reset(); assert env.step(0) == (0, 0.0, True, False, {})
seen = {(s, a): ((0.0, True) if a == 0 else (0.99, True) if s == 2 else (-0.01, False)) for s in range(3) for a in (0, 1)}
assert np.allclose(plan(3, seen, 0)[:, 1], [0.97, 0.98, 0.99])
x = [episodes_to_prize(4, "coin toss", s, 10 ** 6) for s in range(4000)]
assert abs(np.mean(x) - 16) < 1, np.mean(x)
print("all checks passed")
