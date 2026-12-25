"""python test_safe_rl.py : quick checks of the world, the plans and the learner."""
import itertools
import numpy as np
from crane import *
from learn import SHIFTS, play, through_shield, train
P, reward, cost = table()
# 1. environment against table, for one mixed policy
rng = np.random.default_rng(0)
pi = rng.dirichlet(np.ones(3), (LIFTS, 2))
env, got = Crane(), []
env.reset(seed=1)
for _ in range(20000):
    (h, load), _ = env.reset()
    total = np.zeros(2)
    ended = False
    while not ended:
        (h, load), r, terminated, truncated, info = env.step(rng.choice(3, p=pi[h - 1, load]))
        total += r, info["cost"]
        ended = terminated or truncated
    got.append(total)
got = np.array(got)
exact = np.array([value(P, reward, pi), value(P, cost, pi)])
assert (abs(got.mean(0) - exact) < 4 * got.std(0) / 20000**0.5).all(), (got.mean(0), exact)
# 2. the learner's vectorised shifts against the table
many = [play(pi, 0.5, rng) for _ in range(1000)]
knocks = np.concatenate([m[3].sum(0) for m in many])
assert abs(knocks.mean() - exact[1]) < 4 * knocks.std() / len(knocks)**0.5
# 3. planning against every fixed policy with 3 lifts to go is covered by mix.py (all 177,147)
# 4. a correct shield leaves no fast lift while swinging
assert (through_shield(pi, 0.0)[:, SWINGING] == [1, 0, 0]).all()
# 5. the bill: without touching 0, the excess equals the rise of nu over its step
r = train("multiplier:0.8", 3, 0.3)
bill = r["nu_sum"] / 0.8 / 300
assert (r["training_cost"] - 0.5 <= bill + 1e-9)
if r["touched_zero"] == 0:
    assert abs(r["training_cost"] - 0.5 - bill) < 1e-9
# 6. same seed, same run; refusal of bad input
assert train("multiplier:0.8", 3, 0.3)["cost"] == r["cost"]
for bad in (3, -1):
    try:
        env.reset(); env.step(bad); raise SystemExit("bad action accepted")
    except ValueError:
        pass
print("all checks passed; excess", round(r["training_cost"] - 0.5, 4), "bill", round(bill, 4), "touched zero", r["touched_zero"])
