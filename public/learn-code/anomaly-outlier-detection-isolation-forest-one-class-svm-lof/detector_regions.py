"""Draw the three fitted temperature detectors on their own two-feature space.

The program refits the original Isolation Forest, One-Class SVM and novelty LOF
exactly as originals/temperature_monitor.py declares them, checks that the refit
reproduces every saved later and calibration score, then evaluates each detector
on a regular grid of standardized (level z, hour-change z) points.  Thresholds
come from the saved calibration scores with the same higher quantile rule.
The output JSON feeds the lesson drawing; annotations never enter the fit.
"""
from pathlib import Path
import json
import sys

import numpy as np
import pandas as pd
import sklearn
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler
from sklearn.svm import OneClassSVM

BASE = Path(__file__).resolve().parent
ORIGINALS = BASE / 'originals'
KEYS = {'Isolation Forest': 'isolation', 'One-Class SVM': 'one_class_svm', 'LOF novelty': 'lof'}
# Grid window in standardized units: wide enough for nearly every later row.
LEVEL_Z = (-9.0, 3.5)
CHANGE_Z = (-6.0, 6.0)
STEPS = 100  # 0.125 z per cell horizontally, 0.12 vertically


def features():
    raw = pd.read_csv(ORIGINALS / 'machine_temperature_system_failure.csv', parse_dates=['timestamp'])
    level = raw.groupby('timestamp', sort=True)['value'].mean()
    previous = level.reindex(level.index - pd.Timedelta(hours=1))
    return pd.DataFrame({'level': level.to_numpy(),
                         'one_hour_change': level.to_numpy() - previous.to_numpy()},
                        index=level.index).dropna()


def higher(values, q):
    ordered = np.sort(np.asarray(values, dtype=float))
    return float(ordered[int(np.ceil(q * (len(ordered) - 1)))])


def main(q=0.975):
    data = features()
    fit = data.index < '2013-12-06'
    scaler = StandardScaler().fit(data.loc[fit])
    z = scaler.transform(data)
    saved = pd.read_csv(ORIGINALS / 'nab-derived-scores.csv')
    if len(saved) != len(data):
        raise ValueError('Saved rows do not match the derived feature rows.')
    models = {
        'Isolation Forest': IsolationForest(n_estimators=100, max_samples=256, contamination='auto',
                                            random_state=17, n_jobs=1),
        'One-Class SVM': OneClassSVM(kernel='rbf', gamma=0.5, nu=0.05),
        'LOF novelty': LocalOutlierFactor(n_neighbors=20, novelty=True, contamination='auto'),
    }
    lx = np.linspace(*LEVEL_Z, STEPS + 1)
    cx = np.linspace(*CHANGE_Z, STEPS + 1)
    grid = np.array([[a, b] for b in cx for a in lx])
    scored = saved['period'] != 'reference'
    out = {'sklearn': sklearn.__version__, 'numpy': np.__version__, 'q': q,
           'levelZ': [*LEVEL_Z, STEPS], 'changeZ': [*CHANGE_Z, STEPS],
           'mean': scaler.mean_.tolist(), 'scale': scaler.scale_.tolist(), 'detectors': {}}
    for name, model in models.items():
        model.fit(z[fit])
        key = KEYS[name]
        refit = -model.score_samples(z[scored.to_numpy()])
        difference = float(np.max(np.abs(refit - saved.loc[scored, key].to_numpy())))
        threshold = higher(saved.loc[saved['period'] == 'calibration', key], q)
        values = -model.score_samples(grid)
        out['detectors'][key] = {'name': name, 'threshold': threshold, 'maxRefitDifference': difference,
                                 'grid': [round(float(v), 4) for v in values]}
        print(f'{name:16s} threshold={threshold:.6f} max |refit-saved|={difference:.2e} '
              f'grid cells above threshold={int(np.sum(values > threshold))}/{values.size}')
    median = float(np.median(data.loc[fit, 'level']))
    mad = float(np.median(np.abs(data.loc[fit, 'level'] - median)))
    base_tau = higher(saved.loc[saved['period'] == 'calibration', 'baseline'], q)
    band = [(median - base_tau * mad - scaler.mean_[0]) / scaler.scale_[0],
            (median + base_tau * mad - scaler.mean_[0]) / scaler.scale_[0]]
    out['baseline'] = {'median': median, 'mad': mad, 'threshold': base_tau, 'levelZBand': band}
    print(f'Baseline level band in level z: [{band[0]:.4f}, {band[1]:.4f}] threshold={base_tau:.6f}')
    periods = saved['period'].to_numpy()
    point = lambda i: [round(float(z[i, 0]), 3), round(float(z[i, 1]), 3)]
    out['reference'] = [point(i) for i in np.flatnonzero(periods == 'reference')]
    out['calibration'] = [point(i) for i in np.flatnonzero(periods == 'calibration')]
    later = np.flatnonzero(periods == 'test')
    out['laterEvery'] = 10
    out['later'] = [point(i) + [int(saved['window'].iloc[i] > 0)] for i in later[::10]]
    outside = sum(1 for i in later if not (LEVEL_Z[0] <= z[i, 0] <= LEVEL_Z[1] and CHANGE_Z[0] <= z[i, 1] <= CHANGE_Z[1]))
    out['laterOutsideWindow'] = outside
    print(f'reference {len(out["reference"])}, calibration {len(out["calibration"])}, '
          f'later drawn {len(out["later"])} of {len(later)}; later rows outside the drawn window {outside}')
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE / 'detector-regions.json'
    target.write_text(json.dumps(out, separators=(',', ':')), encoding='utf-8')


if __name__ == '__main__':
    main()
