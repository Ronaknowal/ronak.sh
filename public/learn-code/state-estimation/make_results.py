"""Summaries of finals.json, worked.json and lab_data.json for the page, and the judgement of every line
fixed before the runs. Writes the page's results module and prints the lines.

    python make_results.py [path to the page's results module]
"""
import json, sys
sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from scipy import stats

F = json.load(open('finals.json'))
worked = json.load(open('worked.json'))
lab = json.load(open('lab_data.json'))

ARMS = ['training mean', 'last reading', 'smoother on each neuron', 'pooling then smoothing',
        'autoregression on each neuron', 'window regression', 'two-step fit', 'fitted model', 'true model (limit)']


def runs(prefix):
    return {k: v for k, v in F.items() if k.split('_')[0] == prefix}


def tint(x):
    x = np.asarray(x, float); n = len(x); m = x.mean()
    if n < 2:
        return [float(m), None, None]
    h = stats.t.ppf(0.975, n - 1) * x.std(ddof=1) / np.sqrt(n)
    return [float(m), float(m - h), float(m + h)]


def summary(vals):
    v = np.asarray(vals, float)
    return dict(median=float(np.median(v)), lo=float(v.min()), hi=float(v.max()), n=len(v), each=[float(a) for a in v])


# ------------------------------------------------------------------ A
cells = {}
for name, run in sorted(list(runs('A').items()) + list(runs('Ashort').items()) + list(runs('A12').items())):
    seed = int(name.split('_')[1])
    for r in run['result']:
        key = '%s/%s/%d/%s' % (r['period'], r['noise'], r['train'], r['count'])
        c = cells.setdefault(key, dict(period=r['period'], noise=r['noise'], train=r['train'], count=r['count'], worlds=[], res={}, tuning=[], cos={}))
        c['worlds'].append(seed)
        for arm, sc in r['res'].items():
            for k, v in sc.items():
                c['res'].setdefault(arm, {}).setdefault(k, []).append(v)
        c['tuning'].append(r['tuning'])
        for arm, v in r.get('cosmoothing', {}).items():
            c['cos'].setdefault(arm, []).append(v)
# the true model does not depend on the count: give the chosen-count cells the told cell's row, world by world
for key, c in cells.items():
    if c['count'] == 'chosen':
        told = cells['%s/%s/%d/told' % (c['period'], c['noise'], c['train'])]
        idx = [told['worlds'].index(w) for w in c['worlds']]
        c['res']['true model (limit)'] = {k: [v[i] for i in idx] for k, v in told['res']['true model (limit)'].items()}
A = {}
for key, c in cells.items():
    out = dict(period=c['period'], noise=c['noise'], train=c['train'], count=c['count'], worlds=c['worlds'], arms={})
    for arm, sc in c['res'].items():
        out['arms'][arm] = {k: summary(v) for k, v in sc.items()}
    if c['cos']:
        out['cosmoothing'] = {arm: summary(v) for arm, v in c['cos'].items()}
    tun = c['tuning']
    if 'smoother on each neuron' in tun[0]:
        out['chosen'] = dict(smoother=[t['smoother on each neuron']['chosen'] for t in tun],
                             pooled=[t['pooling then smoothing']['chosen'] for t in tun],
                             window=[t['window regression']['window'] for t in tun],
                             ridge=[t['window regression']['ridge'] for t in tun],
                             window_numbers=[t['window regression']['numbers'] for t in tun],
                             em_rounds=[t['fitted model']['rounds'] for t in tun])
    else:
        out['chosen'] = dict(count=[t['fitted model']['chosen'] for t in tun],
                             pooled_axes=[t['pooling then smoothing']['axes'] for t in tun],
                             pooled_weight=[t['pooling then smoothing']['weight'] for t in tun],
                             two_step_axes=[t['two-step fit']['axes'] for t in tun])
    res = c['res']
    if 'fitted model' in res and 'pooling then smoothing' in res:
        fp = np.array(res['fitted model']['present']); pp = np.array(res['pooling then smoothing']['present'])
        out['fitted_minus_pooling_present'] = tint(fp - pp)
        out['fitted_over_pooling_present'] = summary(fp / pp)
        out['fitted_below_pooling'] = int((fp < pp).sum())
    if 'window regression' in res:
        out['window_minus_fitted_U'] = summary(np.array(res['window regression']['U']) - np.array(res['fitted model']['U']))
    A[key] = out


def cell(period, noise, train, count):
    return A['%s/%s/%d/%s' % (period, noise, train, count)]


lines = []


def line(id_, text, passed, detail):
    lines.append(dict(id=id_, text=text, passed=bool(passed), detail=detail))


c = cell(10, 2.0, 1000, 'chosen')
line('A1', 'turn every 10 bins, 1,000 bins, count chosen: fitted model below pooling then smoothing on the present-estimate error in every world, median ratio at most 0.70',
     c['fitted_below_pooling'] == len(c['worlds']) and c['fitted_over_pooling_present']['median'] <= 0.70,
     dict(below=c['fitted_below_pooling'], worlds=len(c['worlds']), median_ratio=c['fitted_over_pooling_present']['median']))
c1 = cell(None, 2.0, 1000, 'chosen'); c3 = cell(None, 2.0, 3000, 'told')
ok = all(x['fitted_minus_pooling_present'][1] >= -0.010 and x['fitted_minus_pooling_present'][2] <= 0.010 for x in (c1, c3))
line('A2', 'slow world, 1,000 bins (count chosen, 8 worlds) and 3,000 bins (told, 4 worlds): 95% t interval of fitted minus pooling present-estimate error inside ±0.010',
     ok, dict(at_1000=c1['fitted_minus_pooling_present'], at_3000=c3['fitted_minus_pooling_present'], worlds_3000=len(c3['worlds'])))
m3 = {p: cell(p, 2.0, 3000, 'told')['window_minus_fitted_U']['median'] for p in (10, 40)}
m300 = cell(10, 2.0, 300, 'told')['window_minus_fitted_U']['median']
line('A3', 'window regression minus fitted model on U: median at most 0.012 at 3,000 bins in both turning worlds (4 worlds), at least 0.015 at 300 bins with a turn every 10 bins (8 worlds)',
     all(v <= 0.012 for v in m3.values()) and m300 >= 0.015, dict(at_3000={str(k): v for k, v in m3.items()}, at_300=m300))
sm = cell(10, 2.0, 1000, 'told')['arms']['smoother on each neuron']['present']
line('A4', 'turn every 10 bins, 1,000 bins: the smoother on each neuron leaves at least 0.9 of the signal variance in every world', sm['lo'] >= 0.9, dict(lowest=sm['lo']))

# ------------------------------------------------------------------ B
B = {}
for name, run in runs('B').items():
    for r in run['result']:
        k = '%s/%s' % (r['period'], r['noise'])
        for model in ('true model', 'fitted model'):
            e = r[model]
            cut = 1 - e['all'] / e['0']
            share = {L: (e['0'] - e[L]) / (e['0'] - e['all']) for L in e if L not in ('0', 'all')}
            B.setdefault(k, {}).setdefault(model, []).append(dict(world=int(name.split('_')[1]), err=e, cut=cut, share=share))
cuts10 = [x['cut'] for x in B['10/2.0']['true model']]
line('B1', 'turn every 10 bins, noise SD 2, true model: the full smoother cuts the present-estimate error by at least 25% in every world (4 worlds)', min(cuts10) >= 0.25, dict(cuts=cuts10))
s5 = [x['share']['5'] for k in ('10/2.0', '40/2.0', 'None/2.0') for x in B[k]['true model']]
line('B2', 'noise SD 2, true model: waiting 5 bins gets at least 90% of the full smoother\'s cut in every world and setting (4 worlds)', min(s5) >= 0.90, dict(lowest=min(s5)))

# ------------------------------------------------------------------ C
C = {}
for name, run in runs('C').items():
    st = run['result']['starts']
    ll = [s['ll_per_bin'] for s in st]; mod = [s['eig'][0][0] for s in st]; ang = [s['eig'][0][1] for s in st]
    Am = np.array([s['A'] for s in st])
    C[name.split('_')[1]] = dict(starts=len(st), ll_spread=max(ll) - min(ll), mod=[min(mod), max(mod)], ang=[min(ang), max(ang)],
                                 entry_spread=float((Am.max(0) - Am.min(0)).max()), first_rows=[s['A'][0] for s in st],
                                 aligned_err=float(max(np.abs(np.array(s['aligned_A']) - np.array(run['result']['true_A'])).max() for s in st)),
                                 true_A=run['result']['true_A'], U=[min(s['U'] for s in st), max(s['U'] for s in st)])
okC = all(v['ll_spread'] < 0.001 and v['mod'][1] - v['mod'][0] < 0.002 and v['ang'][1] - v['ang'][0] < 0.002 and v['entry_spread'] > 0.1 for v in C.values())
line('C1', 'random starts (10 in one world, 6 in a second): log-likelihood per bin within 0.001, eigenvalue modulus within 0.002 and angle within 0.002 rad, entries of the step matrix more than 0.1 apart', okC,
     {k: dict(ll=v['ll_spread'], mod=v['mod'][1] - v['mod'][0], ang=v['ang'][1] - v['ang'][0], entries=v['entry_spread']) for k, v in C.items()})

# ------------------------------------------------------------------ D
D = {}
for name, run in runs('D').items():
    rows = run['result']['rows']
    best = max(rows, key=lambda r: r['ll_heldout'])['k']
    D[name.split('_')[1]] = dict(eps=run['result']['eps'], best=best, rows=rows)
d1 = [v for v in D.values() if v['eps'] == 1.0]
line('D1', 'a slow third component read at full strength: held-out likelihood highest at 3 components in at least 7 of 8 worlds', sum(v['best'] == 3 for v in d1) >= 7,
     dict(best=[v['best'] for v in d1]))

# ------------------------------------------------------------------ E
E = {}
for name, run in runs('E').items():
    for r in run['result']:
        E.setdefault(str(r['period']), []).append(r)
line('E1', 'every neuron reads the first component only: the second is recovered to at most 0.25 of its variance with a turn every 10 bins and not below 0.95 with no turn, in every world',
     max(r['filtered_second'] for r in E['10']) <= 0.25 and min(r['filtered_second'] for r in E['None']) >= 0.95,
     dict(turn10_max=max(r['filtered_second'] for r in E['10']), noturn_min=min(r['filtered_second'] for r in E['None'])))

# ------------------------------------------------------------------ F
Fr = {}
for name, run in runs('F').items():
    for r in run['result']:
        Fr.setdefault('%s/%s' % (r['model'], r['data']), []).append(dict(r, world=int(name.split('_')[1])))
rise = [r['nis_3000_4000'] - 30 for r in Fr['fitted model (2)/drift']]
line('F1', 'a drift in a third of the neurons raises the fitted model\'s mean normalised surprise by at least 5 above 30 in every world', min(rise) >= 5, dict(lowest_rise=min(rise)))
right = [r['lag1'] for r in Fr['fitted model (2)/clean']]
wrong = [r['lag1'] for k in ('too few (1)/clean', 'no turn/clean') for r in Fr[k]]
line('F2', 'surprises one bin apart: correlation below 0.02 for the right model and above 0.05 for both wrong models in every world', max(right) < 0.02 and min(wrong) > 0.05,
     dict(right_max=max(right), wrong_min=min(wrong)))

P = runs('P')
cpu = {k: v['cpu_seconds'] for k, v in F.items()}
out = dict(A=A, B=B, C=C, D=D, E=E, F=Fr, P={k: v['result'] for k, v in P.items()}, lines=lines, worked=worked, lab=lab,
           cpu_seconds=dict(total=sum(cpu.values()), each=cpu))
for l in lines:
    print(('HELD   ' if l['passed'] else 'FAILED ') + l['id'] + ': ' + l['text'])
print('processor seconds of the final runs: %.0f' % out['cpu_seconds']['total'])

if len(sys.argv) > 1:
    with open(sys.argv[1], 'w', encoding='utf-8') as fh:
        fh.write('/* Written by public/learn-code/state-estimation/make_results.py from the final runs. Do not edit. */\n')
        fh.write('export const results = ' + json.dumps(out) + ';\n')
