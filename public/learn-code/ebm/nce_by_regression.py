"""Noise-contrastive estimation: an energy and its log Z from an ordinary logistic regression."""
import itertools

import numpy as np
from scipy.optimize import brentq
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)

# 1. Strips of three pixels, true J = 1. The noise draws each of the 8 strips equally often.
strips = np.array(list(itertools.product([0, 1], repeat=3)))
changes = np.abs(np.diff(strips, axis=1)).sum(1)
p = np.exp(-1.0 * changes)
log_Z = np.log(p.sum())
p /= p.sum()
print(f"true J = 1, true log Z = {log_Z:.4f}")
print("strips of each kind      J    log Z")
for n in (1_000, 10_000, 100_000):
    x = np.concatenate([rng.choice(8, n, p=p), rng.integers(0, 8, n)])
    y = np.repeat([1, 0], n)                                        # 1 = data, 0 = noise
    fit = LogisticRegression(C=np.inf).fit(changes[x][:, None], y)
    print(f"{n:15,d}    {-fit.coef_[0, 0]:.4f}  {np.log(8) - fit.intercept_[0]:.4f}")

# 2. Only log Z unknown: data N(0, 1) with energy x^2/2, noise N(centre, 1), n points of each.
n, repeats = 1000, 400
truth = 0.5 * np.log(2 * np.pi)
grid = np.linspace(-15, 20, 70_001)
normal = lambda x, m: np.exp(-0.5 * (x - m) ** 2) / np.sqrt(2 * np.pi)
sigmoid = lambda t: 1 / (1 + np.exp(-t))
print(f"\n{n:,} points of each kind, {repeats} repeats, noise N(centre, 1)")
print("centre   predicted error of log Z   measured")
for centre in (0.5, 1.0, 2.0, 3.0):
    a, b = normal(grid, 0), normal(grid, centre)
    info = (a * b / (a + b)).sum() * (grid[1] - grid[0])
    errors = []
    for _ in range(repeats):
        x = np.concatenate([rng.standard_normal(n), centre + rng.standard_normal(n)])
        logit = -0.5 * x ** 2 + 0.5 * (x - centre) ** 2 + truth     # log p0(x) - log noise(x)
        errors.append(brentq(lambda c: sigmoid(logit - c).sum() - n, -15, 25) - truth)
    print(f"  {centre:.1f}          {np.sqrt((1 / info - 2) / n):.4f}               {np.std(errors):.4f}")
