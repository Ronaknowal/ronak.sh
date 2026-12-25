"""Checks of the environment, the learner's input and the sorting rule. Run: python test_slide.py"""
import numpy as np

from slide import *
from experiment import score
from hand_rules import SortingRule
from learn import view, LOOKS, PUSHES, untrained, policy_of

rng = np.random.default_rng(0)
M = dict(strength=1.3, delay=2, lag=0.08, stick=0.0)

# 1. The exact step against 10,000 tiny steps
d, v = 10.0, 0.0
for _ in range(10_000):
    v += 1e-5 * (FULL_SPEED * 1.3 * 0.6 - v) / 0.08
    d -= 1e-5 * v
exact = move(10.0, 0.0, 0.6, M)
assert abs(exact[0] - d) < 1e-3 and abs(exact[1] - v) < 1e-2

# 2. Speed never passes the full-push speed; with no push the tray only slows down
d, v = 0.0, 0.0
for _ in range(100):
    d, v = move(d, v, 1.0, M)
    assert v <= FULL_SPEED * 1.3 + 1e-9
_, slower = move(d, v, 0.0, M)
assert 0 < slower < v

# 3. The delay by hand: strength 1, almost no lag, two steps late
env = Slide(dict(strength=1.0, delay=2, lag=1e-4, stick=0.0), noise=0.0)
env.reset(seed=0, distance=20)
assert np.allclose([env.step(1.0)[0][0] for _ in range(4)], [20, 20, 16, 12], atol=0.01)

# 4. One tray by step() equals the batch, and the end is a termination
machines, starts = draw_machines(rng, "wide", 30), draw_starts(rng, 30)
path, _ = play(step_rule(0.3), machines, starts, rng, noise=0.0)
for i in range(30):
    env, flags = Slide({k: x[i] for k, x in machines.items()}, noise=0.0), []
    (look, left), _ = env.reset(seed=1, distance=starts[i])
    for t in range(STEPS):
        (look, left), _, terminated, truncated, _ = env.step(0.3 * look / 4)
        flags.append(terminated)
        assert abs(look - path[t + 1, i]) < 1e-9 and not truncated
    assert flags == [False] * 39 + [True] and left == 0

# 5. Old pushes do not survive a reset
env = Slide(dict(M, delay=3))
env.reset(seed=1); env.step(1.0); env.reset(seed=1, distance=9)
assert env.under_way == [0, 0, 0] and env.speed == 0

# 6. Almost no sticking equals the exact motion; real sticking holds a small push
a, b = move(5.0, 0.0, 0.5, dict(M, stick=1e-12)), move(5.0, 0.0, 0.5, M)
assert abs(a[0] - b[0]) < 0.02
assert move(5.0, 0.0, 0.04, dict(M, stick=0.05))[0] == 5.0

# 7. A policy never gets what it may not see
looks, pushes = rng.normal(size=(7, LOOKS)), rng.normal(size=(7, PUSHES))
other = looks.copy(); other[:, 1:] += 1
assert (view(looks, pushes, 3, "last look") == view(other, pushes + 1, 3, "last look")).all()
assert (view(looks, pushes, 3, "+ own pushes") == view(other, pushes, 3, "+ own pushes")).all()
assert (view(looks, pushes, 3, "+ past looks") != view(other, pushes, 3, "+ past looks")).any()

# 8. A policy played alone equals the same policy played beside others
actor = untrained([1, 2])
both, _ = play(policy_of(actor, "+ past looks"), machines, np.broadcast_to(starts, (2, 30)), np.random.default_rng(5))
alone, _ = play(policy_of([w[1:] for w in actor], "+ past looks"), machines, starts[None], np.random.default_rng(5))
assert np.allclose(both[:, 1:], alone, atol=1e-5)
good, away = score(policy_of(actor, "+ past looks"), machines, 5)      # one row per run, one column per machine
assert good.shape == away.shape == (2, 30)

# 9. The sorting rule finds a machine that is on its grid
true = dict(strength=np.full(20, np.geomspace(0.4, 2.5, 15)[9]), delay=np.full(20, 2),
            lag=np.full(20, np.geomspace(0.02, 0.2, 5)[2]), stick=np.zeros(20))
rule = SortingRule(0.7, 20)
path, _ = play(rule, true, draw_starts(rng, 20), rng)
assert good_trays(path).all() and np.abs(rule.strength() / true["strength"] - 1).max() < 0.03
print("all 9 checks passed")
