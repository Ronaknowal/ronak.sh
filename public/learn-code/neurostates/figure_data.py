"""Data for three drawings and lab 4 (no finding rests on it).
  - the 2 x 2 grid of the collider drawing: mean arousal and share of trials in each corner
    (grating or blank x lick or none), 100,000 trials of the lick-only cell's task, seed 20398;
  - lab 4: the same example pairs as f4_drift.py (same seeds and generator), with the shift test's
    whole curve of |correlation| against offset;
  - the session grid: one set of 6 sessions (tau 20, unrelated) and one coupled set.
    OMP_NUM_THREADS=1 python figure_data.py
Writes runs/figure_data.json.
"""
import json

import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

import f4_drift as F4


def collider():
    rng = np.random.default_rng(20398)
    n = 100_000
    x = rng.integers(0, 2, n).astype(float)
    a = rng.standard_normal(n)
    lick = (1.5 * x + 0.5 * a + 0.5 * rng.standard_normal(n) > 0.9).astype(float)
    out = []
    for gx in (1, 0):
        for gl in (1, 0):
            sel = (x == gx) & (lick == gl)
            out.append(dict(grating=gx, lick=gl, share=float(sel.mean()), arousal=float(a[sel].mean())))
    return out


def shift_curve(x, y):
    n = len(x)
    half = n // 4
    xs = x[half:n - half]
    m = len(xs)
    win = sliding_window_view(y, m)
    xs_c = (xs - xs.mean()) / xs.std()
    wc = win - win.mean(1, keepdims=True)
    return np.abs((wc @ xs_c) / (m * wc.std(1)))


def examples():
    out = {}
    for row in ['tau0', 'tau2', 'tau5', 'tau20', 'tau100']:
        cfg = F4.ROWS[row]
        rng = np.random.default_rng(20400 + 10 * F4.ROW_INDEX[row])   # block 0 of f4_drift.py
        ex = []
        for _ in range(5):
            X, Y = F4.series(rng, cfg['kind'], cfg['tau'], F4.K)
            x, y = X[0], Y[0]
            curve = shift_curve(x, y)
            ex.append(dict(x=[round(float(v), 3) for v in x[::4]], y=[round(float(v), 3) for v in y[::4]],
                           r=float(np.corrcoef(x, y)[0, 1]), naive_p=float(F4.naive_p(x, y)),
                           shift_p=float(np.mean(curve >= curve[len(curve) // 2])),
                           curve=[round(float(v), 4) for v in curve[::5]]))
        out[row] = ex
    return out


def session_grid():
    out = {}
    for row in ['tau20', 'coupled']:
        cfg = F4.ROWS[row]
        rng = np.random.default_rng(20400 + 10 * F4.ROW_INDEX[row])
        X, Y = F4.series(rng, cfg['kind'], cfg['tau'], F4.K)
        Xc = (X - X.mean(1, keepdims=True)) / X.std(1, keepdims=True)
        Yc = (Y - Y.mean(1, keepdims=True)) / Y.std(1, keepdims=True)
        out[row] = dict(R=(Xc @ Yc.T / F4.N).round(3).tolist(), p=F4.session_p(X, Y))
    return out


if __name__ == '__main__':
    data = dict(collider=collider(), examples=examples(), sessions=session_grid())
    with open('runs/figure_data.json', 'w') as f:
        json.dump(data, f)
    print('collider', [(c['grating'], c['lick'], round(c['share'], 3), round(c['arousal'], 3)) for c in data['collider']])
    print('tau20 example r', [round(e['r'], 3) for e in data['examples']['tau20']])
    print('sessions', {k: v['p'] for k, v in data['sessions'].items()})
