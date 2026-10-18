"""Plug-in MI, the G statistic, and the bias of the plug-in estimate.

Run: python mi_gtest.py
Dependencies: numpy, scipy.
"""
import numpy as np
from scipy.stats import chi2_contingency


def plug_in_mi(counts):
    """Plug-in MI in nats from a nonnegative integer count table."""
    counts = np.asarray(counts, dtype=float)
    p = counts / counts.sum()
    rows, cols = p.sum(axis=1, keepdims=True), p.sum(axis=0, keepdims=True)
    occupied = p > 0
    return float(np.sum(p[occupied] * (np.log(p[occupied]) - np.log((rows @ cols)[occupied]))))


# The G statistic is 2N times the plug-in MI measured in nats.
counts = np.array([[30, 10], [10, 30]])
n = counts.sum()
mi = plug_in_mi(counts)
g, p_value, dof, _ = chi2_contingency(counts, correction=False, lambda_="log-likelihood")
print(f"plug-in MI: {mi:.6f} nats = {mi / np.log(2):.6f} bits")
print(f"2N * MI: {2 * n * mi:.6f}   SciPy G: {g:.6f}   dof: {dof}   p-value: {p_value:.3g}")

# Under independence the plug-in MI is positive on average.
# Large-sample approximation: (A - 1)(B - 1) / (2N) nats.
rng = np.random.default_rng(1)
for categories, observations in [(2, 100), (4, 100), (8, 100), (8, 2000)]:
    values = []
    for _ in range(4000):
        table = np.zeros((categories, categories))
        x = rng.integers(0, categories, observations)
        y = rng.integers(0, categories, observations)
        np.add.at(table, (x, y), 1)
        values.append(plug_in_mi(table))
    approximation = (categories - 1) ** 2 / (2 * observations)
    print(f"{categories}x{categories}, N={observations}: mean plug-in {np.mean(values):.6f} nats,"
          f" approximation {approximation:.6f}")
