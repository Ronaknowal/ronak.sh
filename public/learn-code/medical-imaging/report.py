"""Tables from the saved marks of the test patients: python report.py <folder with test-marks.json>
Reads only; nothing is chosen here. Intervals: 2,000 times, 200 patients are drawn at random with replacement."""
import json, os, sys
import numpy as np
from marks import RATES, at_limit, seven, tied

folder = sys.argv[1]
data = json.load(open(os.path.join(folder, 'test-marks.json'))); patients, results, choices = data['patients'], data['results'], data['choices']
counts = np.array([len(p['balls']) for p in patients]); N = len(counts)
draws = np.stack([np.bincount(np.random.default_rng(1000 + i).integers(0, N, N), minlength=N) for i in range(2000)]).astype(float)
weights = np.concatenate([np.ones((1, N)), draws])       # row 0: the test patients as they are
METHODS = ('network', 'rule', 'one-slice rule')
BANDS = ((5, 8), (8, 12), (12, 18.01))


def interval(v):
    """Value, lower and upper end."""
    return [float(v[0]), *map(float, np.percentile(v[1:], (2.5, 97.5)))]


def show(v, digits=3):
    return ('{:.%df} [{:.%df}, {:.%df}]' % ((digits,) * 3)).format(*v)


def at_rates(scans):
    """Share of nodules found at the seven rates of false marks, for every row of weights."""
    rows = sorted(((m[0], m[1] >= 0, i) for i, s in enumerate(scans) for m in s), key=lambda r: -r[0])
    score, hit, who = (np.array(c) for c in zip(*rows))
    last = np.append(np.flatnonzero(np.diff(score)), len(score) - 1)       # equal scores enter together
    out = np.zeros((len(weights), len(RATES)))
    for k, w in enumerate(weights):
        found, false = np.cumsum(w[who] * hit)[last], np.cumsum(w[who] * ~hit)[last]
        i = np.searchsorted(false, np.array(RATES) * N + 1e-9, side='right') - 1
        out[k] = np.where(i >= 0, found[np.maximum(i, 0)], 0) / (w @ counts)
    return out


def per_patient(rows, limit):
    """For each patient at the score limit: nodules found, false marks, marks on nodule voxels that are no hit."""
    now = [[m for m in r['marks'] if m[0] >= limit] for r in rows]
    return np.array([[sum(m[1] >= 0 for m in s), sum(m[1] < 0 for m in s), sum(m[1] < 0 and m[2] for m in s)] for s in now], float)


scans = {(c, m): [r['marks'] for r in results[c][m]] for c in results for m in results[c]}
print(f'{N} drawn test patients: {(counts > 0).sum()} with a nodule, {(counts == 0).sum()} without; {counts.sum()} nodules')
print('Largest group of marks with one and the same score:', ', '.join(f"{m} {max(tied(scans['A', f'{m} {w}']) for w in (1, 2, 3)):.0%}" for m in METHODS))
print('\nShare of nodules found, average over the seven rates of false marks per scan')
table = {}
for m in METHODS:
    each = [at_rates(scans['A', f'{m} {w}']) for w in (1, 2, 3)]
    table[m] = np.mean(each, 0)
    assert all(abs(e[0].mean() - seven(scans['A', f'{m} {w + 1}'], counts)) < 1e-9 for w, e in enumerate(each))
    print(f'{m:15s} {show(interval(table[m].mean(1)))}   sets 1, 2, 3:', ' '.join(f'{e[0].mean():.3f}' for e in each))
table['random order'] = at_rates(scans['A', 'random order'])
print(f"{'random order':15s} {show(interval(table['random order'].mean(1)))}")
print('network minus rule       ', show(interval((table['network'] - table['rule']).mean(1))))
print('rule minus one-slice rule', show(interval((table['rule'] - table['one-slice rule']).mean(1))))
print('\nfalse marks per scan  ', '  '.join(f'{r:5g}' for r in RATES))
for m in table:
    print(f'{m:22s}', '  '.join(f'{v:5.2f}' for v in table[m][0]))

print('\nAt the fixed score limit, scanner A')
print('method           set  limit     found  false/scan  without a nodule  hit  only false  not called  | without: called  not called | on nodule, no hit')
for m in METHODS:
    for w in (1, 2, 3):
        limit = choices[f'{m} {w}']['limit']; r = at_limit(scans['A', f'{m} {w}'], counts, limit); near = per_patient(results['A'][f'{m} {w}'], limit)[:, 2].sum()
        print(f"{m:15s}  {w}   {limit:.6f}  {r['found']:4d}  {r['false_per_scan']:9.2f}  {r['false_per_scan_without']:15.2f}  {r['hit']:4d}  {r['only_false']:9d}  {r['not_called']:9d}  | {r['without_called']:14d}  {r['without_not_called']:10d} | {near:9.0f}")

flat = [(i, b, k) for i, p in enumerate(patients) for k, b in enumerate(p['balls'])]
print('\nNodules found by size and place, scanner A, sets 1, 2, 3')
groups = [(f'{lo}-{min(hi, 18):g} mm', lambda b, lo=lo, hi=hi: lo <= b[3] < hi) for lo, hi in BANDS] + [('free', lambda b: not b[4]), ('touching', lambda b: b[4])]
for name, test in groups:
    chosen = [(i, k) for i, b, k in flat if test(b)]; cells = []
    for m in ('network', 'rule'):
        got = [sum(any(x[1] == k and x[0] >= choices[f'{m} {w}']['limit'] for x in results['A'][f'{m} {w}'][i]['marks']) for i, k in chosen) for w in (1, 2, 3)]
        cells.append(f'{m} ' + ' '.join(f'{g:3d}' for g in got))
    marked = [sum(any(x[1] == k for x in results['A'][f'network {w}'][i]['marks']) for i, k in chosen) for w in (1, 2, 3)]
    cells.append('network, any score ' + ' '.join(f'{g:3d}' for g in marked))
    print(f'{name:9s} {len(chosen):3d} nodules   ' + '   '.join(cells))

print('\nMasks at the fixed limit, scanner A')
for m, w in ((m, w) for m in ('network', 'rule') for w in (1, 2, 3)):
    rows = results['A'][f'{m} {w}']; limit = choices[f'{m} {w}']['limit']
    dice = [2 * r['voxels'][0] / (r['voxels'][1] + r['voxels'][2]) for r, n in zip(rows, counts) if n]
    high = [(d, i) for d, i in zip(dice, np.flatnonzero(counts))]
    missed = [(d, int(i)) for d, i in high if counts[i] > sum(x[1] >= 0 and x[0] >= limit for x in rows[i]['marks']) > 0]
    error = [abs(x[3] / (np.pi / 6 * patients[i]['balls'][x[1]][3] ** 3 / 1000) - 1) for i, r in enumerate(rows) for x in r['marks'] if x[1] >= 0 and x[0] >= limit]
    print(f'{m:8s} set {w}  mean Dice over {len(dice)} scans with a nodule {np.mean(dice):.3f}; best Dice of a scan with a missed nodule {max(missed)[0] if missed else float("nan"):.3f}; middle error of the volume of hits {100 * np.median(error) if error else float("nan"):.0f}%')

print('\nThe same patients on other scanners, fixed limits, mean of three sets')
chart = {}
for c in results:
    chart[c] = {}
    for m in ('network', 'rule'):
        each = np.mean([per_patient(results[c][f'{m} {w}'], choices[f'{m} {w}']['limit']) for w in (1, 2, 3)], 0)
        base = np.mean([per_patient(results['A'][f'{m} {w}'], choices[f'{m} {w}']['limit']) for w in (1, 2, 3)], 0)
        share = weights @ each[:, 0] / (weights @ counts); less = share - weights @ base[:, 0] / (weights @ counts)
        false = weights @ each[:, 1] / N
        one = [per_patient(results[c][f'{m} {w}'], choices[f'{m} {w}']['limit']) for w in (1, 2, 3)]
        sets = [int(o[:, 0].sum()) for o in one]
        chart[c][m] = dict(found=sets, false=[round(float(o[:, 1].mean()), 3) for o in one])      # one value per training set
        print(f"{c:15s} {m:8s} found {share[0] * counts.sum():6.1f} ({' '.join(map(str, sets))})  share minus A {show(interval(less))}  false marks per scan {show(interval(false), 2)} ({' '.join(f'{o[:, 1].mean():.2f}' for o in one)})")
print('\nWrong pixel size, network, score limits times (2 / 1.5)^2 = 1.78, sets 1, 2, 3:')
r = [at_limit(scans['pixels', f'network {w}'], counts, choices[f'network {w}']['limit'] * 16 / 9) for w in (1, 2, 3)]
print('found', *[q['found'] for q in r], ' false marks per scan', *[f"{q['false_per_scan']:.2f}" for q in r])
print('\nNodules that never pass -300 HU in a scan without noise (lying alone in the lung):')
width = [b[3] for _, b, _ in flat]
for k, v in data['highest'].items():
    low = [w for w, h in zip(width, v) if h <= -300]
    print(f'{k:10s} {len(low)} of {len(v)}' + (f', widest {max(low):.1f} mm' if low else ''))

wider = sum(b[3] > v for p, v in zip(patients, data['widest_vessel']) for b in p['balls'])
print(f'\nNodules wider than every vessel of the same patient: {wider} of {counts.sum()}')

if len(sys.argv) > 2:                                     # what the page draws
    out = sys.argv[2]; os.makedirs(out, exist_ok=True); names = {'network': 'network', 'rule': 'rule', 'one-slice rule': 'flat', 'random order': 'random'}
    page = dict(nodules=int(counts.sum()), curve={names[m]: [interval(table[m][:, j]) for j in range(7)] for m in table}, scanners=chart)
    json.dump(page, open(os.path.join(out, 'page.json'), 'w'), separators=(',', ':'))
    steps, start = {}, {}                                 # limits on the slider: from the loosest over evenly spaced marks to the strictest, and the chosen one
    for m in METHODS:
        s = sorted({x[0] for q in scans['A', f'{m} 1'] for x in q}); limit = choices[f'{m} 1']['limit']
        some = sorted({s[int(k)] for k in np.linspace(0, len(s) - 1, 41)} | {limit}); some.append(some[-1] + 1)
        steps[names[m]], start[names[m]] = some, some.index(limit)
    lab = dict(counts=counts.tolist(), steps=steps, start=start, methods={names[m]: [[[x[0], int(x[1] >= 0)] for x in s] for s in scans['A', f'{m} 1']] for m in METHODS})
    json.dump(lab, open(os.path.join(out, 'lab-marks.json'), 'w'), separators=(',', ':'))
