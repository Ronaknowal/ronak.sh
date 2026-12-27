"""Regressing out a lick, with statsmodels (the ordinary library route) and by hand.

2,000 trials; a coin chooses grating or blank; arousal (hidden) is read by the pupil before the
grating; the task asks for a lick after the grating. The cell follows only the lick and arousal:
    y = lick + 0.5 arousal + noise
Every setting is a choice of ours. Seed 20301 is run 1 of the final runs.
    OMP_NUM_THREADS=1 python regress_out.py
"""
import numpy as np
import statsmodels.api as sm

from f3_regress_out import trials

rng = np.random.default_rng(20301)
d = trials(rng, 'lick-only')
x, y, lick, pupil = d['x'], d['y'], d['lick'], d['pupil']

plain = y[x == 1].mean() - y[x == 0].mean()
print(f"plain difference of trial means (grating minus blank): {plain:+.3f}")

for name, cols in [('grating + pupil', [x, pupil]), ('grating + lick', [x, lick])]:
    fit = sm.OLS(y, sm.add_constant(np.column_stack(cols))).fit()
    lo, hi = fit.conf_int()[1]
    print(f"{name:16s} grating coefficient {fit.params[1]:+.3f}  (95% interval {lo:+.3f} to {hi:+.3f})")

# the same coefficient by hand: least squares on [1, grating, lick]
X = np.column_stack([np.ones_like(y), x, lick])
b = np.linalg.solve(X.T @ X, X.T @ y)
print(f"by hand, grating + lick: {b[1]:+.3f}")

# why it turns negative: among trials WITH a lick, blanks are the aroused ones
for g, name in [(1, 'grating'), (0, 'blank  ')]:
    sel = (x == g) & (lick == 1)
    print(f"trials with a lick after a {name}: {sel.sum():4d}, mean pupil {pupil[sel].mean():+.2f}")
