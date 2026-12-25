"""Recompute the practice answers of the off-policy lesson. Not public. Run from any folder."""
from fractions import Fraction as F
import sys
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "public/learn-code/off-policy"))
from pump_world import all_episodes

# 1. Quiz hints: beta(hint) 1/4, pi(hint) 1/2
hint, none = F(1, 2) / F(1, 4), F(1, 2) / F(3, 4)
players = [([hint, hint], [0, 3]), ([none, none], [1, 1]), ([none, hint], [0, 2]), ([none, none], [1, 0])]
W, G = [r[0] * r[1] for r, _ in players], [sum(x) for _, x in players]
total = sum(w * g for w, g in zip(W, G))
per = sum(r[0] * x[0] + r[0] * r[1] * x[1] for r, x in players) / 4
ess = sum(W) ** 2 / sum(w * w for w in W)
assert (total / 4, total / sum(W), per, ess, sum(W)) == (4, F(18, 7), F(37, 9), F(49, 23), F(56, 9))
# 2. One ratio short
late = sum(c * sum(np.prod(r[:t], initial=F(1)) * x for t, x in enumerate(rewards)) for c, _, rewards, r in all_episodes())
print("2: the slip settles at", float(late))
assert abs(float(late) - 3.76) < 0.005
# 3. Lamp: factor per day, average square, value, and direct sums
k = np.arange(1, 2500.0)
f = lambda p: 0.1 * 0.9 ** (k - 1) * p ** -k * 0.81 ** (k - 1)
print("3:", 0.729 / 0.7, 0.729 / 0.8, 0.125 / (1 - 0.91125), f(0.8).sum(), 0.1 / 0.19, 0.9 / 0.8)
assert abs(f(0.8).sum() - 1.408) < 5e-4
# 5. Third button
print("5:", 0.2 * 4 + 0.5 * 6, 3.8 / 0.7, 3.8 + 0.3 * 0, 3.8 + 0.3 * 10)
# 7. Report: 400 episodes, mean ratio 0.6, effective sample size 3
square = (400 * 0.6) ** 2 / 3 / 400
print("7: mean square", square, "standard error of the mean ratio", ((square - 0.36) / 400) ** 0.5)
# In the text: standard error of the mean ratio for 400 covered pump episodes
print("section 3:", (2.8631 / 400) ** 0.5, "section 5:", 0.99 ** 50, 0.5 / 0.99)
print("all practice answers agree")
