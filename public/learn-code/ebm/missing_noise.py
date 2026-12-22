"""Practice: noise that never produces 000 or 111, the two strips without a change."""
import itertools

import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
strips = np.array(list(itertools.product([0, 1], repeat=3)))
changes = np.abs(np.diff(strips, axis=1)).sum(1)
p = np.exp(-1.0 * changes)
log_Z = np.log(p.sum())
p /= p.sum()
n = 100_000
data = rng.choice(8, n, p=p)
print(f"true J = 1, true log Z = {log_Z:.4f}")
for name, q in (("all eight strips", np.ones(8) / 8), ("six strips", (changes > 0) / 6)):
    x = np.concatenate([data, rng.choice(8, n, p=q)])
    y = np.repeat([1, 0], n)
    fit = LogisticRegression(C=np.inf).fit(changes[x][:, None], y)
    J, learned = -fit.coef_[0, 0], np.log((q > 0).sum()) - fit.intercept_[0]
    print(f"noise on {name:17s} J = {J:.4f}   log Z = {learned:.4f}   log Z that belongs to this J = {np.log(np.exp(-J * changes).sum()):.4f}")
