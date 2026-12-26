"""Checks of the programs. Run: python test_automl_meta.py"""
import itertools
from pathlib import Path
import numpy as np
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from worlds import LIBRARY, SETTINGS, make_dataset, score_settings
from starts import M, PastTable, best_of, exact_random, expected_gain, follow, portfolio, search_from

rng = np.random.default_rng(9)
assert M == 72 and tuple(SETTINGS[LIBRARY]) == (0, 0)

# The library default of the grid is SVC() on standardised columns, on the same rows.
(train, fresh, second), _ = make_dataset("like", 7)
X, y = train[0][:60], train[1][:60]
cv, error = score_settings(X, y, *fresh, 0)
scaler = StandardScaler().fit(X)
assert np.isclose(error[LIBRARY], (SVC().fit(scaler.transform(X), y).predict(scaler.transform(fresh[0])) != fresh[1]).mean())
again, _ = make_dataset("like", 7)
assert np.array_equal(again[0][0], train[0]) and not np.isin(second[0][:, 0], fresh[0][:, 0]).any()

# Greedy lists: never worse than their start, and at least 63% of the best possible gain on the past table.
for _ in range(200):
    log = rng.random((6, 7)); value = lambda s: 1 - log[:, list(s)].min(1).mean()
    for k in (1, 2, 3):
        best = max(value(s) for s in itertools.combinations(range(7), k))
        assert value(portfolio(log, k)) >= (1 - (1 - 1 / k) ** k) * best - 1e-12

# One try, by hand: means 20, 22, 21; variance 25; covariances +20 and -10.
table = PastTable(rng.random((5, M)))
table.m, table.S, table.noise = np.array([20., 22, 21]), np.array([[25., 20, -10], [20, 25, 0], [-10, 0, 25]]), 0
mean, spread = table.update([0], np.array([28.]))
assert np.allclose(mean, [28, 28.4, 17.8]) and np.allclose(spread[1:], [3, 21 ** 0.5])

# Expected gain against a plain simulation.
draw = rng.normal(0.3, 0.2, 400000)
assert abs(expected_gain(0.3, 0.2, 0.25) - np.maximum(0.25 - draw, 0).mean()) < 1e-3

# Orders hold no setting twice, and the pick follows cross-validation.
log = rng.random((8, M))
for order in (portfolio(log, 16), PastTable(log).order(log[0], 16), best_of(log, np.arange(8), 16), *search_from([[0, 5, 60], [1, 2, 3]], log[0], 16)):
    assert len(set(map(int, order))) == 16
assert np.array_equal(follow([0, 1, 2], np.array([.3, .2, .25]), np.array([.1, .4, .2])), [.1, .4, .4])

# Random tries: the exact mean against 20,000 drawn orders, with many equal scores.
a, b = rng.integers(0, 9, M) / 20, rng.random(M)
assert np.allclose(exact_random(a, b), np.mean([follow(rng.permutation(M)[:16], a, b) for _ in range(20000)], 0), atol=0.01)

# The logbooks: sizes, no missing values, no dataset twice.
sizes = {"like": 160, "wavy": 50, "straight": 25, "relative": 40, "real": 41, "trial-like": 200, "trial-wavy": 50}
for kind, size in sizes.items():
    files = [np.load(f) for f in sorted((Path(__file__).parent / "tables").glob(f"{kind}-*.npz"))]
    fresh_ = np.concatenate([f["fresh"] for f in files])
    assert len(fresh_) == size and np.isfinite(fresh_).all() and len(np.unique(fresh_.reshape(size, -1), axis=0)) == size
print("all checks passed")
