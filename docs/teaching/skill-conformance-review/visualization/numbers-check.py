"""Recompute every number the revised Visualization lesson states outside the programmes.

Run from the repository root: python -B docs/teaching/skill-conformance-review/visualization/numbers-check.py
Needs NumPy, SciPy and pandas (local run: Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, pandas 2.3.3).
"""
import csv
import json
from fractions import Fraction as F
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

root = Path(__file__).resolve().parents[4]
wine = json.loads((root / 'src/learn/data/visualization-wine-summary.json').read_text(encoding='utf-8'))
rows = list(csv.DictReader((root / 'public/learn-assets/neural-training-diagnostics-reproducible-experiments/wine.csv').open(encoding='utf-8')))
checks = []


def check(name, condition):
    assert condition, name
    checks.append(name)


# §1 one row, one count, one rectangle
first = [(int(r['row_id']), float(r['alcohol']), int(r['target'])) for r in rows[:8]]
check('first eight rows', [(i, a) for i, a, _ in first] == [(0, 14.23), (1, 13.2), (2, 13.16), (3, 14.37), (4, 13.24), (5, 14.2), (6, 14.39), (7, 14.06)])
check('first eight are cultivar 0', all(t == 0 for *_, t in first))
check('rows 1, 2, 4 in [13, 13.5)', [i for i, a, _ in first if 13 <= a < 13.5] == [1, 2, 4])
check('other five in [14, 14.5)', [i for i, a, _ in first if 14 <= a < 14.5] == [0, 3, 5, 6, 7])
count = wine['counts'][5]
check('bin [13, 13.5) holds 35 of 178', wine['edges'][5] == 13.0 and count == 35 and wine['rows'] == 178)
check('height 0.393', round(35 / (178 * 0.5), 3) == 0.393)
check('area 0.197 = 35/178', round(35 / (178 * 0.5) * 0.5, 3) == 0.197 and abs(35 / 178 - 0.19663) < 1e-5)
check('max full-sample density below the 0.45 axis', max(c / (178 * 0.5) for c in wine['counts']) < 0.45)

# §2 histogram lab defaults
values = [1, 1, 2, 2, 3, 4, 7, 8]
counts, _ = np.histogram(values, [0, 2, 4, 8])
check('counts 2, 3, 3', counts.tolist() == [2, 3, 3])
check('count-bar areas 4, 6, 12', (counts * np.array([2, 2, 4])).tolist() == [4, 6, 12])
dens = [F(int(c), 8 * w) for c, w in zip(counts, [2, 2, 4])]
check('densities 0.125, 0.1875, 0.09375', [float(d) for d in dens] == [0.125, 0.1875, 0.09375])
check('areas 2/8, 3/8, 3/8 sum to 1', [d * w for d, w in zip(dens, [2, 2, 4])] == [F(2, 8), F(3, 8), F(3, 8)])

# §3 scales
check('25 -> pixel 140', 40 + 25 / 100 * 400 == 140)
check('10 is 9/99 linear and 1/2 logarithmic', abs((10 - 1) / 99 - 9 / 99) < 1e-15 and np.log10(10) / 2 == 0.5)
check('5 sits in the first 5% of a linear 1..100 axis', (5 - 1) / 99 < 0.05)

# §4 three intervals for ten constructed measurements
s = np.array([2, 4, 5, 5, 6, 6, 7, 7, 8, 10.])
m, sd, n = s.mean(), s.std(ddof=1), len(s)
t = stats.t.ppf(0.975, n - 1)
check('t(0.975, 9) constant', abs(t - 2.2621571628540993) < 1e-12)
check('mean 6, SD 2.211', m == 6 and round(sd, 3) == 2.211)
check('8 of 10 inside mean ± SD', int(((s >= m - sd) & (s <= m + sd)).sum()) == 8)
check('CI half-width 1.58, 4.42 to 7.58', round(t * sd / np.sqrt(n), 2) == 1.58 and round(m - t * sd / np.sqrt(n), 2) == 4.42 and round(m + t * sd / np.sqrt(n), 2) == 7.58)
pi = t * sd * np.sqrt(1 + 1 / n)
check('PI half-width 5.25, 0.75 to 11.25', round(pi, 2) == 5.25 and round(m - pi, 2) == 0.75 and round(m + pi, 2) == 11.25)
check('mean ± SD 3.79 to 8.21', round(m - sd, 2) == 3.79 and round(m + sd, 2) == 8.21)

# §6 Wine
g = {x['cultivar']: x for x in wine['groups']}
check('means 13.745, 12.279, 13.154', [round(g[c]['mean'], 3) for c in (0, 1, 2)] == [13.745, 12.279, 13.154])
check('SDs 0.462, 0.538, 0.53', [round(g[c]['sample_sd'], 3) for c in (0, 1, 2)] == [0.462, 0.538, 0.53])
bars = {c: (g[c]['mean'] - g[c]['sample_sd'], g[c]['mean'] + g[c]['sample_sd']) for c in g}
overlap = lambda a, b: bars[a][0] < bars[b][1] and bars[b][0] < bars[a][1]
check('cultivar 2 bar overlaps both; 0 and 1 do not overlap', overlap(2, 0) and overlap(2, 1) and not overlap(0, 1))
check('transposed table columns sum to the all-rows column', all(sum(g[c]['counts'][i] for c in g) == wine['counts'][i] for i in range(10)))
check('group sizes 59, 71, 48', [g[c]['n'] for c in (0, 1, 2)] == [59, 71, 48])

# Practice 1: pandas.cut default intervals are closed on the right
p = pd.cut([1, 3, 3, 6, 9], [0, 3, 9])
check('pandas.cut right-closed counts 3, 2', pd.Series(p).value_counts(sort=False).tolist() == [3, 2] and str(p.categories[0]) == '(0, 3]')
check('right-closed densities 1/5, 1/15, areas 3/5, 2/5', [F(3, 15), F(2, 30)] == [F(1, 5), F(1, 15)] and [F(3, 15) * 3, F(2, 30) * 6] == [F(3, 5), F(2, 5)])
left, _ = np.histogram([1, 3, 3, 6, 9], [0, 3, 9])
check('left-closed counts 1, 4; densities 1/15, 2/15; areas 1/5, 4/5', left.tolist() == [1, 4] and [F(1, 15), F(4, 30)] == [F(1, 15), F(2, 15)] and [F(1, 15) * 3, F(4, 30) * 6] == [F(1, 5), F(4, 5)])

# Practice 2: bars on a log axis
check('lengths 1 and 3 decades from 1; 2 and 4 from 0.1', [np.log10(10), np.log10(1000)] == [1, 3] and [np.log10(10 / .1), np.log10(1000 / .1)] == [2, 4])

# Practice 3: a standard error captioned as SD
t24 = stats.t.ppf(0.975, 24)
check('10/sqrt(25) = 2; t(0.975, 24) * 2 = 4.13', 10 / np.sqrt(25) == 2 and round(t24, 3) == 2.064 and round(2 * t24, 2) == 4.13)

print(f'{len(checks)} checks pass:')
for name in checks:
    print(' -', name)
