"""Read the final runs, print every table of the page and judge the six success lines.

    OMP_NUM_THREADS=1 python judge.py

Intervals are 95 % t intervals over the ten runs (t = 2.262 for 9 degrees of freedom).
Differences are taken run by run (the same injuries) before the interval is formed.
Balanced accuracy: the mean of the share of regrowing injuries called regrowing and the share
of stopped injuries called stopped; a coin scores .50.
"""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
T9 = 2.2621571627409915
DAYS = ['30', '60', '120', '240']
READINGS = ['score gain', 'constrained score gain', 'amplitude ratio', 'motor-unit count ratio', 'late motor units']
DETECT_ARMS = READINGS + ['calendar rule', 'late or count', 'all readings together']
SHARE_ARMS = ['the average', 'cut-share curve', 'all of it', 'calendar rule', 'motor-unit count', 'late motor units',
              'count and late, averaged', 'curve and readings together']
SHARE_READINGS = ['all of it', 'calendar rule', 'motor-unit count', 'late motor units', 'count and late, averaged']
SETTINGS = ['default', 'psi0_0.5', 'psi0_0.7', 'taumat_30', 'taumat_120', 'sample_5', 'sample_10', 'sample_40',
            'countsd_0.1', 'countsd_0.3', 'sproutdelay_1.0', 'displace', 'psiinf_0.95']


def load():
    return {s: json.load(open(os.path.join(HERE, 'runs', f'{s}.json'), encoding='utf-8')) for s in SETTINGS}


def ci(values):
    v = np.asarray(values, float)
    half = T9 * v.std(ddof=1) / np.sqrt(len(v))
    return dict(mean=float(v.mean()), half=float(half), lo=float(v.mean() - half), hi=float(v.mean() + half),
                runs=[float(x) for x in v])


def series(rec, day, path):
    out = []
    for r in sorted(rec['runs'], key=int):
        x = rec['runs'][r][day]
        for k in path:
            x = x[k]
        out.append(x)
    return out


def summary():
    R = load()
    S = {'detect': {}, 'share': {}, 'split': {}, 'edges': [], 'cpu_seconds': 0.0, 'runs': {}}
    for s, rec in R.items():
        S['runs'][s] = len(rec['runs'])
        S['cpu_seconds'] += sum(rec['cpu_seconds'].values())
        S['detect'][s] = {d: {a: ci(series(rec, d, ['detect', 'acc', a])) for a in DETECT_ARMS} for d in DAYS}
        S['split'][s] = {d: {k: ci(series(rec, d, ['detect', 'score_split', k])) for k in ('cut under 0.8', 'cut 0.8 or more')} for d in DAYS}
        for d in DAYS:
            for a, (idx, n) in rec['runs']['1'][d]['detect']['chosen'].items():
                for r in rec['runs']:
                    idx, n = rec['runs'][r][d]['detect']['chosen'][a]
                    if idx in (0, n - 1):
                        S['edges'].append(f'{s} day {d} run {r} {a} at index {idx} of {n}')
        if 'share' in rec['runs']['1']['30']:
            S['share'][s] = {d: dict({a: ci(series(rec, d, ['share', 'mae', a])) for a in SHARE_ARMS},
                                     mean_share=ci(series(rec, d, ['share', 'mean_share'])),
                                     n=ci(series(rec, d, ['share', 'n']))) for d in DAYS}
    S['edges'] = sorted(set(S['edges']))

    def diff(setting, day, a, others):
        rec = R[setting]
        x = np.array(series(rec, day, ['detect', 'acc', a]))
        y = np.max([series(rec, day, ['detect', 'acc', o]) for o in others], axis=0)
        return ci(x - y)

    lines = {}
    four = ['score gain', 'constrained score gain', 'amplitude ratio', 'motor-unit count ratio']
    l1 = {f'{s} day {d}': diff(s, d, 'late motor units', four) for s in ('default', 'psi0_0.5') for d in ('30', '60')}
    lines['L1'] = dict(cells=l1, passed=all(c['mean'] >= 0.05 and c['lo'] > 0 for c in l1.values()))
    l1b = {f'psi0_0.7 day {d}': diff('psi0_0.7', d, 'late motor units', four) for d in ('30', '60')}
    lines['L1b'] = dict(cells=l1b, passed=all(c['mean'] >= 0.05 and c['lo'] > 0 for c in l1b.values()))
    v = S['detect']['psiinf_0.95']['240']['late motor units']
    lines['L2'] = dict(value=v, passed=v['mean'] <= 0.60)
    c60, c240 = S['detect']['default']['60']['motor-unit count ratio'], S['detect']['default']['240']['motor-unit count ratio']
    lines['L3'] = dict(day60=c60, day240=c240, change=c240['mean'] - c60['mean'],
                       passed=abs(c240['mean'] - c60['mean']) <= 0.03 and c240['mean'] >= 0.70)
    sc = {d: S['detect']['default'][d]['score gain'] for d in DAYS}
    lines['L4'] = dict(cells=sc, passed=all(c['mean'] <= 0.75 for c in sc.values()))
    for name, setting in (('L5', 'default'), ('L5 with sprouts pushed out', 'displace')):
        cells = {}
        for d in DAYS:
            curve = np.array(series(R[setting], d, ['share', 'mae', 'cut-share curve']))
            for a in SHARE_READINGS:
                cells[f'day {d} curve minus {a}'] = ci(curve - np.array(series(R[setting], d, ['share', 'mae', a])))
        lines[name] = dict(cells=cells, passed=all(c['hi'] < 0 for c in cells.values()))
    rec = R['default']
    lor = np.array(series(rec, '120', ['detect', 'acc', 'late or count']))
    best = np.maximum(series(rec, '120', ['detect', 'acc', 'late motor units']), series(rec, '120', ['detect', 'acc', 'motor-unit count ratio']))
    l6 = ci(lor - best)
    lines['L6'] = dict(value=l6, passed=l6['mean'] >= 0.02 and l6['lo'] > 0)
    S['lines'] = lines
    return S


def fmt(c):
    return f"{c['mean']:.3f} ± {c['half']:.3f}"


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    S = summary()
    print(f"runs per setting: {S['runs']}")
    print(f"processor time of the final runs: {S['cpu_seconds'] / 60:.2f} min")
    real = [e for e in S['edges'] if 'calendar rule' not in e]
    print(f"thresholds at an end of their list, the calendar rule (a yes/no rule) left out: {len(real)}")
    for e in real:
        print('  ', e)
    print('\nHas regrowth arrived? Balanced accuracy, mean ± 95 % t half-width over 10 runs (a coin scores .50)')
    for s in S['detect']:
        print(f'\n[{s}]')
        print('day  ' + ' | '.join(DETECT_ARMS))
        for d in DAYS:
            print(f'{d:>3}  ' + ' | '.join(fmt(S['detect'][s][d][a]) for a in DETECT_ARMS))
    print('\nThe score gain split by cut share (default)')
    for d in DAYS:
        sp = S['split']['default'][d]
        print(f"day {d}: cut under 0.8 {fmt(sp['cut under 0.8'])}; cut 0.8 or more {fmt(sp['cut 0.8 or more'])}")
    print('\nHow much came back by regrowth? Mean absolute error on the repaired share (0 to 1)')
    for s in S['share']:
        print(f'\n[{s}]')
        print('day  mean share | ' + ' | '.join(SHARE_ARMS))
        for d in DAYS:
            x = S['share'][s][d]
            print(f"{d:>3}  {x['mean_share']['mean']:.3f} | " + ' | '.join(fmt(x[a]) for a in SHARE_ARMS))
    print('\nSuccess lines')
    for k, v in S['lines'].items():
        print(f"{k}: {'passed' if v['passed'] else 'FAILED'}")
        for key in ('cells',):
            if key in v:
                for name, c in v[key].items():
                    print(f'   {name}: {fmt(c)}')
        for key in ('value', 'day60', 'day240'):
            if key in v:
                print(f'   {key}: {fmt(v[key])}')
        if 'change' in v:
            print(f"   change: {v['change']:+.3f}")


if __name__ == '__main__':
    main()
