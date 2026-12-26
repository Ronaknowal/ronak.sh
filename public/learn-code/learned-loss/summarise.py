"""Reads runs/ and prints every table. Writes results.json. Intervals are 95% t intervals."""
import json
import numpy as np
from scipy.stats import t as student
M = {n: json.load(open('runs/main_%d.json' % n)) for n in (300, 30)}; load = lambda f: json.load(open('runs/%s.json' % f))
def interval(x): x = np.asarray(x, float); return [float(x.mean()), float(student.ppf(.975, len(x) - 1) * x.std(ddof=1) / len(x) ** .5)]
R = dict(mean={}, sets={}, fixed={}, against={}, commuters={})
for n, S in M.items():
    first = next(iter(S.values())); R['mean'][n], R['sets'][n] = {}, {}
    for k, arms in first['scores'].items():
        R['sets'][n][k] = {a: [v['scores'][k][a] for v in S.values()] for a in arms}; R['mean'][n][k] = {a: float(np.mean(v)) for a, v in R['sets'][n][k].items()}
        print('\n%d past commuters, %s' % (n, k), {a: round(v, 3) for a, v in first['fixed'][k].items()})
        for a, v in R['sets'][n][k].items(): print('  %-20s %.3f   sets %.3f to %.3f   minus free %+.3f +- %.3f' % (a, np.mean(v), min(v), max(v), *interval(np.subtract(v, R['sets'][n][k]['free loss']))))
    R['fixed'] |= first['fixed'] if n == 300 else {}
    R['against'][n] = {k: {a: interval(np.subtract(v, R['sets'][n][k]['free loss'])) for a, v in w.items() if a != 'free loss'} for k, w in R['sets'][n].items()}
    z = [np.load('runs/main_%d_%s.npz' % (n, s)) for s in S]; free = np.mean([q['free loss'] for q in z], 0)
    R['commuters'][n] = {a: interval(np.mean([q[a] for q in z], 0) - free) for a in z[0].files if a != 'free loss'}
    print('  over exam commuters, minus free:', {a: '%+.3f +- %.3f' % tuple(v) for a, v in R['commuters'][n].items()})
R['dials'] = {a: [v['dials'][a] for v in M[300].values()] for a in M[300]['201']['dials'] if a != 'counted belief'}
print('\nextra, cap below, cap above, pull to the average:', [[round(float(v), 3) for v in (d[1], np.exp(d[2]), np.exp(d[3]), np.exp(d[0]))] for d in R['dials']['extra + two caps']])
print('width of the rounded corner:', np.exp([d[1] for d in R['dials']['rounded corner']]).round(1), ' extra alone:', np.round([d[1] for d in R['dials']['squared + extra']], 1), ' level:', np.round([d[1] for d in R['dials']['own level']], 2))
b = np.array([v['dials']['counted belief'] for v in M[300].values()]); print('counted belief: average', b[:, 0].round(2), 'spread', b[:, 1].round(2))
s = load('stairs'); R['stairs'] = {a: {j: [v[a]['scores'][j] for v in s.values()] for j in ('5', '10', '20', '50', '1000')} for a in s['201']}; R['step'] = [float(np.exp(v['step']['dials'][0])) for v in s.values()]
print('\nstairs, mean over sets:', {a: {j: round(float(np.mean(v)), 3) for j, v in w.items()} for a, w in R['stairs'].items()}, 'own step', np.round(R['step'], 2))
p = load('penalties'); R['penalties'] = {k: p[k] for k in ('best', 'average_only', 'own_trips')}; R['penalties']['miss'] = {}
for k, v in p['runs'].items():
    for a, w in v.items(): R['penalties']['miss'].setdefault(k.rsplit(',', 1)[0], {}).setdefault(a, []).append(w['miss'])
print('\npenalties', {k: round(v, 3) for k, v in R['penalties'].items() if k != 'miss'})
for k, v in R['penalties']['miss'].items():
    print(' ', k, {a: [round(float(np.mean(w)), 2), round(max(w), 2)] for a, w in v.items()}, 'learned minus together, minus one by one:', [['%+.3f +- %.3f' % tuple(interval(np.subtract(v['seven learned'], v[a])))] for a in ('seven counted, all together', 'seven counted, one by one')])
R['formulas'] = load('formulas'); e = load('elsewhere'); R['elsewhere'] = {a: [v[a] for v in e.values()] for a in e['201']}
print('\nrain model:', {a: round(float(np.mean(v)), 3) for a, v in R['elsewhere'].items()}, {a: '%+.3f +- %.3f' % tuple(interval(np.subtract(v, R['elsewhere']['free loss']))) for a, v in R['elsewhere'].items() if a != 'free loss'})
R['practice'] = load('practice'); json.dump(R, open('results.json', 'w'), indent=0)
