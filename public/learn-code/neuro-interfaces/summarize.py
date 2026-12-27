"""Collect the runs into results.json and score the five lines fixed before the runs.

Reads fit_E1_*.json, fit_E2_*.json (from fit.py), pores.json (pores.py) and interface.json
(interface.py) from the folder given (default: this one).  Prints every line, passed or failed.
"""
import glob
import json
import os
import sys

import numpy as np

here = sys.argv[1] if len(sys.argv) > 1 else '.'


def wilson(k, n, z=1.96):
    """95 % Wilson interval for k successes out of n."""
    if n == 0:
        return [0.0, 1.0]
    p = k / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return [float(max(0.0, centre - half)), float(min(1.0, centre + half))]


def count(flags):
    flags = [bool(v) for v in flags]
    return dict(k=sum(flags), n=len(flags), share=sum(flags) / len(flags), wilson=wilson(sum(flags), len(flags)))


def covers(fit, truth):
    return fit['low'] <= truth <= fit['high']


def summarise(cell, experiment):
    truth = cell['r_dc']
    d = cell['draws']
    s = dict(electrode=cell['electrode'], name=cell['name'], n=cell['n'], r_ct=cell['r_ct'], r_d=cell['r_d'],
             tau_d=cell['tau_d'], f_low=cell['f_low'], f_ct=cell['f_ct'], r_dc=truth,
             f_low_over_f_ct=cell['f_low'] / cell['f_ct'], rule_1k_over_truth=cell['rule_1k'] / truth,
             truth_lowest_over_truth=cell['truth_lowest'] / truth)
    s['lowest_over_truth_median'] = float(np.median([x['lowest'] / truth for x in d]))
    s['lowest_is_bound'] = count([x['lowest'] * (1 - 3 * 0.01) <= truth for x in d])
    for key in ('four', 'six'):
        if key not in d[0]:
            continue
        s[key] = dict(ratio_median=float(np.median([x[key]['r_dc'] / truth for x in d])),
                      ratio_low=float(min(x[key]['r_dc'] / truth for x in d)),
                      ratio_high=float(max(x[key]['r_dc'] / truth for x in d)),
                      decades_median=float(np.median([x[key]['decades'] for x in d])),
                      within_1_25=count([abs(np.log(x[key]['r_dc'] / truth)) <= np.log(1.25) for x in d]),
                      covers=count([covers(x[key], truth) for x in d]),
                      wide=count([x[key]['decades'] > 1 for x in d]))
    if experiment == 'E1':
        s['aic_no_leak_preferred'] = count([x['four']['aic'] >= x['aic_no_leak'] - 2 for x in d])
        s['wide_or_no_leak'] = count([x['four']['decades'] > 1 or x['four']['aic'] >= x['aic_no_leak'] - 2 for x in d])
    return s


def pooled(cells, test):
    flags = [f for c in cells for f in test(c)]
    return count(flags)


out = {}
cpu = 0.0
for experiment in ('E1', 'E2'):
    cells = []
    for path in sorted(glob.glob(os.path.join(here, f'fit_{experiment}_*.json'))):
        run = json.load(open(path))
        cpu += run['cpu_seconds']
        cells += [summarise(c, experiment) | {'_draws': c['draws']} for c in run['cells']]
    out[experiment] = cells

lines = {}
# Line 1: f_low <= f_ct: within x1.25 in >= 95 %, covers in >= 90 % (per cell)
e1 = out['E1']
seen = [c for c in e1 if c['f_low'] <= c['f_ct']]
lines['1'] = dict(text='E1, f_low <= f_ct: four-part R_dc within x1.25 in >= 95 % and interval covers in >= 90 % of draws, every cell',
                  cells=len(seen),
                  worst_within=min(c['four']['within_1_25']['share'] for c in seen),
                  worst_covers=min(c['four']['covers']['share'] for c in seen),
                  pooled_within=pooled(seen, lambda c: [abs(np.log(x['four']['r_dc'] / c['r_dc'])) <= np.log(1.25) for x in c['_draws']]),
                  pooled_covers=pooled(seen, lambda c: [covers(x['four'], c['r_dc']) for x in c['_draws']]))
lines['1']['passed'] = lines['1']['worst_within'] >= 0.95 and lines['1']['worst_covers'] >= 0.90
# How often an interval that truly covers 95 % of the time falls as low as the worst cell, by chance alone
from scipy.stats import binom
worst_k = min(c['four']['covers']['k'] for c in seen)
p_one = float(binom.cdf(worst_k, 40, 0.95))
lines['1']['chance'] = dict(worst_k=worst_k, p_one_cell=p_one, expected_cells=p_one * len(seen),
                            cells_at_or_below=sum(c['four']['covers']['k'] <= worst_k for c in seen))
far = [c for c in e1 if c['f_low'] >= 100 * c['f_ct']]
lines['2'] = dict(text='E1, f_low >= 100 f_ct: interval wider than one decade or AIC does not prefer the leak, in >= 90 % of draws, every cell',
                  cells=len(far), worst=min(c['wide_or_no_leak']['share'] for c in far) if far else None)
lines['2']['passed'] = bool(far) and lines['2']['worst'] >= 0.90
e2 = out['E2']
unseen = [c for c in e2 if 1 / (2 * np.pi * c['tau_d']) <= c['f_low']]
lines['3'] = dict(text='E2, diffusion corner at or below f_low: four-part interval covers in <= 20 % of draws, every cell',
                  cells=len(unseen), worst=max(c['four']['covers']['share'] for c in unseen),
                  pooled=pooled(unseen, lambda c: [covers(x['four'], c['r_dc']) for x in c['_draws']]))
lines['3']['passed'] = lines['3']['worst'] <= 0.20
allc = e1 + e2
lines['4'] = dict(text='Check (a theorem): the lowest-frequency reading x (1 - 3 x 0.01) <= R_dc in >= 99 % of all draws',
                  pooled=pooled(allc, lambda c: [x['lowest'] * 0.97 <= c['r_dc'] for x in c['_draws']]))
lines['4']['passed'] = lines['4']['pooled']['share'] >= 0.99
reach = [c for c in e2 if c['f_low'] <= 0.1 / (2 * np.pi * c['tau_d'])]
rest = [c for c in e2 if c not in reach]
miss_wide = pooled(rest, lambda c: [x['six']['decades'] > 1 for x in c['_draws'] if not covers(x['six'], c['r_dc'])])
lines['5'] = dict(text='E2: six-part interval covers in >= 90 % where f_low <= 0.1/(2 pi tau_d); elsewhere, where it does not cover, it is wider than one decade in >= 90 %',
                  reach_cells=len(reach), reach_worst=min(c['six']['covers']['share'] for c in reach) if reach else None,
                  rest_cells=len(rest), rest_missing_and_wide=miss_wide)
lines['5']['passed'] = bool(reach) and lines['5']['reach_worst'] >= 0.90 and miss_wide['share'] >= 0.90
out['lines'] = lines
for experiment in ('E1', 'E2'):
    for c in out[experiment]:
        c.pop('_draws')
out['E3'] = json.load(open(os.path.join(here, 'pores.json')))
out['byhand'] = json.load(open(os.path.join(here, 'interface.json')))
out['cpu_seconds_fits'] = cpu
json.dump(out, open(os.path.join(here, 'results.json'), 'w'), indent=1)

for key, line in lines.items():
    print(f"line {key}: {'PASSED' if line['passed'] else 'FAILED'} - {line['text']}")
    print('   ', {k: v for k, v in line.items() if k not in ('text', 'passed')})
print(f"fit processor seconds {cpu:.1f}")
for experiment in ('E1', 'E2'):
    print(f"\n{experiment}: electrode | R_d/R_ct, tau_d | f_low | f_low/f_ct | 1 kHz/R_dc | lowest/R_dc | four: median, covers, decades" + (" | six: median, covers, decades" if experiment == 'E2' else " | AIC no-leak"))
    for c in out[experiment]:
        extra = (f" | {c['six']['ratio_median']:.3f} {c['six']['covers']['k']}/{c['six']['covers']['n']} {c['six']['decades_median']:.3f}" if 'six' in c
                 else f" | {c['aic_no_leak_preferred']['k']}/{c['aic_no_leak_preferred']['n']}")
        print(f"{c['electrode']:2d} | {c['r_d'] / c['r_ct']:.1f}, {c['tau_d']} | {c['f_low']:g} | {c['f_low_over_f_ct']:.3g} | {c['rule_1k_over_truth']:.4f} | "
              f"{c['lowest_over_truth_median']:.3f} | {c['four']['ratio_median']:.3f} {c['four']['covers']['k']}/{c['four']['covers']['n']} {c['four']['decades_median']:.3f}{extra}")
