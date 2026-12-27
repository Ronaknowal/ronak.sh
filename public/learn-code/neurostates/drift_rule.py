"""Two unrelated slow signals: the ordinary test against the slow-drift hand rule.

Each pair: two independent series of 1,000 bins whose value carries over by exp(-1/tau) per bin.
The ordinary test (scipy.stats.pearsonr) treats the 1,000 bins as independent. The hand rule says it
calls an unrelated pair significant at about 2 Phi(-1.96 sqrt(tanh(1/tau))), whatever the length.
400 pairs per time constant; settings ours.
    OMP_NUM_THREADS=1 python drift_rule.py
"""
import numpy as np
from scipy import stats
from scipy.signal import lfilter

rng = np.random.default_rng(7)
n, pairs = 1000, 400


def slow(tau):
    carry = np.exp(-1 / tau)
    e = rng.standard_normal(n)
    out = lfilter([np.sqrt(1 - carry ** 2)], [1, -carry], e[1:], zi=[carry * e[0]])[0]
    return np.concatenate([[e[0]], out])


print(" tau (bins)   n_eff   hand rule   simulated")
for tau in [3, 10, 50]:
    hits = sum(stats.pearsonr(slow(tau), slow(tau))[1] < 0.05 for _ in range(pairs))
    rule = 2 * stats.norm.cdf(-1.96 * np.sqrt(np.tanh(1 / tau)))
    print(f"{tau:8d} {n * np.tanh(1 / tau):9.1f} {rule:10.3f} {hits / pairs:11.3f}")
