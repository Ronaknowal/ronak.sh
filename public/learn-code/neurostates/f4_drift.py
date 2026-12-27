"""F4: two slow signals. How often does each test call their correlation significant at 5%?

Series of 1,000 bins. Tests: the ordinary (naive) test of a correlation; the effective-count
correction (n_eff = n (1 - r1x r1y)/(1 + r1x r1y) with fitted lag-one carry-overs); the shift test
(Harris 2020: the middle half of one series against the other slid by every offset up to a quarter
of the length; p = share of offsets whose |correlation| is at least the unshifted one's); session
permutation (6 sessions, all 720 pairings; statistic = mean correlation of matched sessions).
Each row: 1,000 sets of 6 sessions; the first three tests use session 1 of each set.
Seeds 20400 + 10 row + block.
    OMP_NUM_THREADS=1 python f4_drift.py <row>
Writes runs/f4_<row>.json.
"""
import itertools
import json
import sys
import time

import numpy as np
from numpy.lib.stride_tricks import sliding_window_view
from scipy import stats
from scipy.signal import lfilter

N = 1000
SETS = 1000
K = 6
PERMS = np.array(list(itertools.permutations(range(K))))
ROWS = {
    'tau0': dict(kind='ar', tau=0), 'tau2': dict(kind='ar', tau=2), 'tau5': dict(kind='ar', tau=5),
    'tau20': dict(kind='ar', tau=20), 'tau100': dict(kind='ar', tau=100),
    'trend': dict(kind='trend', tau=20), 'walk': dict(kind='walk', tau=None),
    'coupled': dict(kind='coupled', tau=20),
}
ROW_INDEX = {name: i for i, name in enumerate(ROWS)}


def series(rng, kind, tau, k):
    """k pairs (x, y) of one kind."""
    ex, ey = rng.standard_normal((k, N)), rng.standard_normal((k, N))
    if kind == 'coupled':                       # innovations correlated .2 in the same session
        ey = 0.2 * ex + np.sqrt(1 - 0.04) * ey
    if kind == 'walk':
        return np.cumsum(ex, 1), np.cumsum(ey, 1)
    carry = 0.0 if tau == 0 else np.exp(-1.0 / tau)
    s = np.sqrt(1 - carry ** 2)

    def stationary(e):
        out = np.empty_like(e)
        out[:, 0] = e[:, 0]                     # unit variance from the first bin
        out[:, 1:] = lfilter([s], [1, -carry], e[:, 1:], axis=1, zi=carry * e[:, :1])[0]
        return out
    x, y = stationary(ex), stationary(ey)
    if kind == 'trend':
        line = np.linspace(1, -1, N)
        x, y = x + line, y + line
    return x, y


def lag1(v):
    v = v - v.mean()
    return float(v[:-1] @ v[1:] / (v @ v))


def naive_p(x, y):
    return stats.pearsonr(x, y)[1]


def neff_p(x, y):
    r = np.corrcoef(x, y)[0, 1]
    p1, p2 = lag1(x), lag1(y)
    neff = max(N * (1 - p1 * p2) / (1 + p1 * p2), 4.0)
    t = r * np.sqrt((neff - 2) / (1 - r * r))
    return float(2 * stats.t.sf(abs(t), neff - 2))


def shift_p(x, y):
    half = N // 4
    xs = x[half:N - half]
    m = len(xs)
    win = sliding_window_view(y, m)             # rows: y[s : s + m] for s = 0 .. N - m
    xs_c = (xs - xs.mean()) / xs.std()
    wc = win - win.mean(1, keepdims=True)
    r = np.abs((wc @ xs_c) / (m * wc.std(1)))
    r0 = r[half]
    return float(np.mean(r >= r0))


def session_p(X, Y):
    Xc = (X - X.mean(1, keepdims=True)) / X.std(1, keepdims=True)
    Yc = (Y - Y.mean(1, keepdims=True)) / Y.std(1, keepdims=True)
    R = Xc @ Yc.T / N
    stat = R[np.arange(K)[None, :], PERMS].mean(1)
    return float(np.mean(stat >= stat[0]))      # PERMS[0] is the matched pairing


def main(row):
    cfg = ROWS[row]
    t0 = time.process_time()
    hits = dict(naive=0, n_eff=0, shift=0, session=0)
    examples = []
    for block in range(10):
        rng = np.random.default_rng(20400 + 10 * ROW_INDEX[row] + block)
        for _ in range(SETS // 10):
            X, Y = series(rng, cfg['kind'], cfg['tau'], K)
            x, y = X[0], Y[0]
            hits['naive'] += naive_p(x, y) < 0.05
            hits['n_eff'] += neff_p(x, y) < 0.05
            sp = shift_p(x, y)
            hits['shift'] += sp <= 0.05
            hits['session'] += session_p(X, Y) <= 0.05
            if block == 0 and len(examples) < 5 and cfg['kind'] == 'ar':
                examples.append(dict(x=[round(float(v), 3) for v in x[::4]], y=[round(float(v), 3) for v in y[::4]],
                                     r=float(np.corrcoef(x, y)[0, 1]), naive_p=float(naive_p(x, y)), shift_p=sp))
    rates = {k: v / SETS for k, v in hits.items()}
    tau = cfg['tau']
    hand = None if not tau else float(2 * stats.norm.cdf(-1.96 * np.sqrt(np.tanh(1.0 / tau))))
    out = dict(row=row, cfg=cfg, sets=SETS, rates=rates, hand_rule=hand, examples=examples,
               cpu_seconds=time.process_time() - t0)
    with open(f'runs/f4_{row}.json', 'w') as f:
        json.dump(out, f)
    print(row, {k: round(v, 3) for k, v in rates.items()}, 'hand rule', hand, f"{out['cpu_seconds']:.1f} s")


if __name__ == '__main__':
    for r in sys.argv[1:]:
        main(r)
