"""One simulated bench study, analysed two ways.

Three rats with coated probes, three with bare probes, 50 cells each. The coating does
NOTHING here (effect 0): every difference between the arms comes from the rats.
Spike amplitudes in microvolts; every setting is a choice of ours.

    OMP_NUM_THREADS=1 python study.py
"""
import numpy as np
from scipy import stats

import world as W

rng = np.random.default_rng(42)
n_a, n_c, sigma_a, sigma_c = 3, 50, 20.0, 40.0
y = W.balanced(rng, n_a, n_c, sigma_a, sigma_c, effect=0.0, reps=1)[0]   # (arm, rat, cell)

print("rat averages, bare   :", np.round(y[0].mean(axis=1), 1), "microvolts")
print("rat averages, coated :", np.round(y[1].mean(axis=1), 1), "microvolts")
diff = y[1].mean() - y[0].mean()
print(f"coated minus bare    : {diff:+.1f} microvolts")

cells = stats.ttest_ind(y[1].ravel(), y[0].ravel())
rats = stats.ttest_ind(y[1].mean(axis=1), y[0].mean(axis=1))
print(f"cell-level test      : t = {cells.statistic:6.2f} on {2 * n_a * n_c - 2} df, p = {cells.pvalue:.2g}")
print(f"animal-means test    : t = {rats.statistic:6.2f} on {2 * n_a - 2} df, p = {rats.pvalue:.2g}")

icc = sigma_a ** 2 / (sigma_a ** 2 + sigma_c ** 2)
deff = 1 + (n_c - 1) * icc
print(f"ICC {icc:.2f}, design effect {deff:.1f}: the cell-level test calls a coating that does")
print(f"nothing 'significant' in about {W.hand_rule(icc, n_c):.0%} of such studies (hand rule)")
