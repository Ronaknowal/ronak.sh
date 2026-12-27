"""F2: three wirings that give the same correlation between face motion and a cell (a demonstration).

Bins of 100 ms, 20,000 bins per run. Arousal is a slow series (carry-over 0.95 per bin).
  A  arousal drives the face (through a filter of time constant tau_f) and the cell (tau_y);
     no arrow between face and cell
  B  the face drives the cell through a filter (tau 5 bins)
  C  the cell drives the face through a filter (tau 5 bins)
Each wiring's weight is set on the tuning run (seed 20201) so that the correlation is .50; finals are
seeds 20202 to 20221. "Set the face": the experimenter replaces the face by random values; we read the
slope of the cell on the set face passed through the same 5-bin filter. "Silence the cell" (C only).
The lag of the cross-correlation peak is a property of the filters built in here, not of tissue.
    OMP_NUM_THREADS=1 python f2_wirings.py
Writes runs/f2_wirings.json.
"""
import json
import time

import numpy as np
from scipy.signal import lfilter

import world as W

N = 20000
MAXLAG = 30


def smooth(x, tau):
    if tau == 0:
        return x.copy()
    k = np.exp(-1.0 / tau)
    return lfilter([1 - k], [1, -k], x)


def z(x):
    return (x - x.mean()) / x.std()


def draw(seed, wiring, weight, tau_f=0, tau_y=5, set_face=False, silence=False):
    rng = np.random.default_rng(seed)
    a = W.ar1(rng, N, 0.95)
    noise_f, noise_y, noise_c = rng.standard_normal(N), rng.standard_normal(N), rng.standard_normal(N)
    set_values = rng.standard_normal(N)
    if wiring == 'A':
        f = weight * z(smooth(a, tau_f)) + noise_f
        y = weight * z(smooth(a, tau_y)) + noise_y
        if set_face:
            f = set_values * f.std()
    elif wiring == 'B':
        f = z(a) + noise_f
        if set_face:
            f = set_values * f.std()
        y = weight * smooth(f, 5) / smooth(z(a) + noise_c, 5).std() + noise_y
    else:
        y = z(a) + noise_y
        if silence:
            y = np.zeros(N)
        f = weight * smooth(y, 5) / smooth(z(a) + noise_c, 5).std() + noise_f
        if set_face:
            f = set_values * f.std()
    return f, y


def corr(f, y):
    return float(np.corrcoef(f, y)[0, 1])


def correlogram(f, y):
    out = []
    for L in range(-MAXLAG, MAXLAG + 1):      # positive L: the cell follows the face by L bins
        if L >= 0:
            out.append(corr(f[:N - L], y[L:]))
        else:
            out.append(corr(f[-L:], y[:N + L]))
    return out


def calibrate(wiring, tau_f, tau_y, target=0.5):
    lo, hi = 0.05, 5.0
    for _ in range(40):
        mid = (lo + hi) / 2
        r = corr(*draw(20201, wiring, mid, tau_f, tau_y))
        lo, hi = (mid, hi) if r < target else (lo, mid)
    return (lo + hi) / 2


CASES = [('A', 0, 5, 'main'), ('B', 0, 5, 'main'), ('C', 0, 5, 'main'),
         ('A', 0, 0, 'lag'), ('A', 0, 2, 'lag'), ('A', 0, 10, 'lag'),
         ('A', 2, 0, 'lag'), ('A', 5, 0, 'lag'), ('A', 10, 0, 'lag')]


def main():
    t0 = time.process_time()
    out = []
    for wiring, tf, ty, kind in CASES:
        w = calibrate(wiring, tf, ty)
        runs = []
        for seed in range(20202, 20222):
            f, y = draw(seed, wiring, w, tf, ty)
            cg = correlogram(f, y)
            lag = int(np.argmax(cg)) - MAXLAG
            fs, ys = draw(seed, wiring, w, tf, ty, set_face=True)
            sf = z(smooth(fs, 5))
            slope = float(np.polyfit(sf, ys, 1)[0])
            row = dict(seed=seed, corr=corr(f, y), lag=lag, set_slope=slope)
            if wiring == 'C' and kind == 'main':
                f0, _ = draw(seed, wiring, w, tf, ty, silence=True)
                row['face_var'] = float(f.var())
                row['face_var_silenced'] = float(f0.var())
            if seed == 20202:
                idx = np.random.default_rng(1).choice(N, 200, replace=False)
                row['scatter'] = [[round(float(f[i]), 3), round(float(y[i]), 3)] for i in idx]
                row['set_scatter'] = [[round(float(sf[i]), 3), round(float(ys[i]), 3)] for i in idx]
                row['correlogram'] = [round(c, 4) for c in cg]
            runs.append(row)
        out.append(dict(wiring=wiring, tau_f=tf, tau_y=ty, kind=kind, weight=w, runs=runs))
        print(wiring, tf, ty, kind, f'weight {w:.4f}', 'lags', sorted(set(r['lag'] for r in runs)))
    cpu = time.process_time() - t0
    with open('runs/f2_wirings.json', 'w') as f:
        json.dump(dict(cpu_seconds=cpu, cases=out), f)
    print(f'{cpu:.1f} processor seconds')


if __name__ == '__main__':
    main()
