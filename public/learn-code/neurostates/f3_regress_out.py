"""F3: regressing out a reading. Trials with a grating (x = 1) or a blank (x = 0), chosen by a coin.
Arousal (hidden) is read by the pupil BEFORE the grating (reliability .5). The task asks for a lick
after the grating. An uninstructed movement u, not caused by the grating, is read with reliability .8.
Four cells (all settings ours):
  lick-only     y = L + 0.5 arousal + noise
  grating       y = x + 0.5 arousal + noise
  decision      y = x + 0.5 arousal + noise, and the lick follows y (y drives L)
  uninstructed  y = x + 0.5 arousal + 0.7 u + noise
Arms estimate the grating's coefficient: plain difference of trial means; regress out the pupil;
the uninstructed-movement reading; the lick; pupil + lick. Held-out total, unique and shared shares
(5 random folds: trials are independent here by construction), the reduced model by refitting and by
shuffling the group in time (Musall et al.). Seeds 20301 to 20320, 2,000 trials each.
Also the residual-confounding check (seeds 20351 to 20370).
    OMP_NUM_THREADS=1 python f3_regress_out.py
Writes runs/f3_regress_out.json.
"""
import json
import time

import numpy as np
from scipy import stats

TRIALS = 2000
CELLS = ['lick-only', 'grating', 'decision', 'uninstructed']
ARMS = {'plain difference': [], 'pupil (before the grating)': ['pupil'], 'uninstructed reading': ['u_read'],
        'lick': ['lick'], 'pupil + lick': ['pupil', 'lick']}


def trials(rng, cell, n=TRIALS):
    x = rng.integers(0, 2, n).astype(float)
    a = rng.standard_normal(n)
    pupil = np.sqrt(0.5) * a + np.sqrt(0.5) * rng.standard_normal(n)
    u = rng.standard_normal(n)
    u_read = np.sqrt(0.8) * u + np.sqrt(0.2) * rng.standard_normal(n)
    noise = rng.standard_normal(n)
    lick_noise = 0.5 * rng.standard_normal(n)
    if cell == 'decision':
        y = x + 0.5 * a + noise
        lick = (y + lick_noise > 0.9).astype(float)
    else:
        lick = (1.5 * x + 0.5 * a + lick_noise > 0.9).astype(float)
        if cell == 'lick-only':
            y = lick + 0.5 * a + noise
        elif cell == 'grating':
            y = x + 0.5 * a + noise
        else:
            y = x + 0.5 * a + 0.7 * u + noise
    return dict(x=x, pupil=pupil, u_read=u_read, lick=lick, y=y)


def ols(cols, y):
    X = np.column_stack([np.ones(len(y))] + cols)
    b, *_ = np.linalg.lstsq(X, y, rcond=None)
    return b, X


def held_share(cols, y, folds):
    res = tot = 0.0
    for test in folds:
        train = np.setdiff1d(np.arange(len(y)), test)
        b, _ = ols([c[train] for c in cols], y[train])
        X = np.column_stack([np.ones(len(test))] + [c[test] for c in cols])
        res += ((y[test] - X @ b) ** 2).sum()
        tot += ((y[test] - y[train].mean()) ** 2).sum()
    return 1 - res / tot


def truths():
    rng = np.random.default_rng(20399)
    n = 1_000_000
    out = {}
    for cell in CELLS:
        d = trials(rng, cell, n)
        total = d['y'][d['x'] == 1].mean() - d['y'][d['x'] == 0].mean()
        direct = 0.0 if cell == 'lick-only' else 1.0
        out[cell] = dict(direct=direct, total=float(total),
                         lick_on_grating=float(d['lick'][d['x'] == 1].mean()),
                         lick_on_blank=float(d['lick'][d['x'] == 0].mean()))
    return out


def main():
    t0 = time.process_time()
    result = dict(truths=truths(), runs=[])
    for seed in range(20301, 20321):
        rng = np.random.default_rng(seed)
        for cell in CELLS:
            d = trials(rng, cell)
            row = dict(seed=seed, cell=cell, coef={}, se={})
            for arm, extra in ARMS.items():
                b, X = ols([d['x']] + [d[e] for e in extra], d['y'])
                resid = d['y'] - X @ b
                cov = np.linalg.inv(X.T @ X) * (resid @ resid) / (len(resid) - X.shape[1])
                row['coef'][arm] = float(b[1])
                row['se'][arm] = float(np.sqrt(cov[1, 1]))
            # regress out the lick first, then the grating on the residual (two steps)
            bl, Xl = ols([d['lick']], d['y'])
            r2 = d['y'] - Xl @ bl
            row['coef']['lick, two steps'] = float(ols([d['x']], r2)[0][1])
            folds = np.array_split(rng.permutation(TRIALS), 5)
            full = held_share([d['x'], d['lick']], d['y'], folds)
            only_x = held_share([d['x']], d['y'], folds)
            only_l = held_share([d['lick']], d['y'], folds)
            perm = rng.permutation(TRIALS)
            shuf_x = held_share([d['x'][perm], d['lick']], d['y'], folds)
            shuf_l = held_share([d['x'], d['lick'][perm]], d['y'], folds)
            row['shares'] = dict(full=full, grating_alone=only_x, lick_alone=only_l,
                                 unique_grating_refit=full - only_l, unique_lick_refit=full - only_x,
                                 shared_refit=only_x + only_l - full,
                                 unique_grating_shuffle=full - shuf_x, unique_lick_shuffle=full - shuf_l)
            result['runs'].append(row)
    # residual confounding: running speed (no effect on the cell) correlated .45 with arousal
    conf = []
    c, gamma, n = 0.45, 1.0, 20000
    for rel in [0.2, 0.5, 0.8]:
        vals = []
        for seed in range(20351, 20371):
            rng = np.random.default_rng(seed)
            a = rng.standard_normal(n)
            run = c * a + np.sqrt(1 - c * c) * rng.standard_normal(n)
            y = gamma * a + rng.standard_normal(n)
            p = np.sqrt(rel) * a + np.sqrt(1 - rel) * rng.standard_normal(n)
            adj = ols([run, p], y)[0][1]
            raw = ols([run], y)[0][1]
            vals.append(dict(seed=seed, adjusted=float(adj), unadjusted=float(raw)))
        conf.append(dict(rel=rel, corr=c, formula_share=(1 - rel) / (1 - c * c * rel),
                         formula_coef=gamma * c * (1 - rel) / (1 - c * c * rel), runs=vals))
    result['confound'] = conf
    result['cpu_seconds'] = time.process_time() - t0
    with open('runs/f3_regress_out.json', 'w') as f:
        json.dump(result, f)
    for cell in CELLS:
        rs = [r for r in result['runs'] if r['cell'] == cell]
        print(cell, {k: round(float(np.median([r['coef'][k] for r in rs])), 3) for k in rs[0]['coef']})
    print(f"{result['cpu_seconds']:.1f} processor seconds")


if __name__ == '__main__':
    main()
