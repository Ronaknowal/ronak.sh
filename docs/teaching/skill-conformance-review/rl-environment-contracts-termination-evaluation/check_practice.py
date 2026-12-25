"""python -B check_practice.py : the numbers of practice 2 to 5, the checks and the worked examples."""
import os, sys
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/rl-contracts")); sys.path.insert(0, ".")
import report
near = lambda a, b: np.allclose(a, b, atol=1e-9)
# 2: the repaired and the faulty code as printed on the page
V = np.array([10, 4, 20, 6.]); A, B, C, D = range(4); gamma = 0.9
reward = np.array([1, 0, 5, 2, -1.]); terminated = np.array([0, 0, 1, 1, 0], bool); truncated = np.array([0, 1, 0, 1, 1], bool)
obs, final_obs = np.array([B, A, A, B, D]), np.array([0, C, D, C, B])
over = terminated | truncated; last_obs = np.where(over, final_obs, obs)
assert near(reward + gamma * (1 - terminated) * V[last_obs], [4.6, 18, 5, 2, 2.6])
assert near((reward + gamma * (1 - terminated) * V[obs])[1], 9)
# 3: aim once or never, by backward recursion over (steps left, aimed)
v = {(0, 0): 0, (0, 1): 0}; aim = {}
for h in range(1, 20):
    v[h, 1] = 1 + v[h - 1, 1]; a, w = -4 + v[h - 1, 1], v[h - 1, 0]; aim[h] = a - w; v[h, 0] = max(a, w)
assert aim[5] == 0 and all((aim[h] > 0) == (h > 5) for h in aim) and near(-4 + 0.8 / 0.2, 0)
# 4
assert near([4 + .5 * 2 + .25 * 6 + .125 * 12, 4 + .5 * 2 + .25 * 8, 4 + .5 * 2], [8, 7, 5])
# 5
a, b = np.array([62, 71, 66, 59, 64, 190.]), np.array([70, 74, 69, 77, 72, 20.])
assert near([np.median(a), np.median(b), report.iqm(a), report.iqm(b)], [65, 71, 65.75, 71.25]) and round(a.mean(), 1) == 85.3 and round(b.mean(), 1) == 63.7
assert near(report.chance_ahead(b, a), 23 / 36)
for s in range(4): print("practice 5, interval of the IQM difference:", [round(float(x), 1) for x in report.difference(a, b, np.random.default_rng(s))])
# worked examples in the text
assert near(3 + .95 * 60, 60) and near(0 + .95 * 3 + .95 ** 2 * 60, 57) and near(2 / (1 - .9), 20) and near(3 * 100 - 6, 294)
print("all agree")
