"""Reads every final run (runs.json), prints the success lines fixed before the finals and the summary
tables, and writes the page's results module. Usage:
  python -B judge.py                 read runs.json, print, write ../../../src/learn/data/neuro-popdyn-results.js
  python -B judge.py --collect DIR   first gather DIR/*.json into runs.json (one file, keyed by run name)
  python -B judge.py --js PATH       write the results module to PATH instead
"""
import sys, os, json, glob
import numpy as np
from scipy import stats

here = os.path.dirname(os.path.abspath(__file__))
if '--collect' in sys.argv:
    d = sys.argv[sys.argv.index('--collect') + 1]
    runs = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(os.path.join(d, '*.json')))}
    json.dump(runs, open(os.path.join(here, 'runs.json'), 'w'), separators=(',', ':'), sort_keys=True)
runs = json.load(open(os.path.join(here, 'runs.json')))
out = {}
lines = []


def tci(x):
    """Median, mean and 95% t interval of a list of paired differences."""
    x = np.asarray(x, float); n = len(x); m = x.mean()
    h = stats.t.ppf(0.975, n - 1) * x.std(ddof=1) / np.sqrt(n) if n > 1 else float('nan')
    return dict(n=n, median=float(np.median(x)), mean=float(m), lo=float(m - h), hi=float(m + h))


def binom_ci(k, n):
    """Wilson 95% interval for a count k of n."""
    if n == 0:
        return [float('nan'), float('nan')]
    p = k / n; z = 1.96; den = 1 + z * z / n
    c = (p + z * z / (2 * n)) / den; h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [float(c - h), float(c + h)]


def line(id_, passed, text):
    lines.append(dict(id=id_, pass_=bool(passed), text=text))
    print(f"{id_}: {'HELD' if passed else 'FAILED'}  {text}")


# ------------------------------------------------------------------ A
A = {}
worlds = [('0.003', '120'), ('0.01', '120'), ('0.03', '120'), ('0.01', '40')]
for sw, n in worlds:
    rs = [v for k, v in runs.items() if k.startswith(f'a_{sw}_{n}_')]
    if not rs:
        continue
    key = f'{sw}/{n}'
    co_arms = list(rs[0]['cosmooth']); fc_arms = list(rs[0]['forecast'])
    w = dict(runs=len(rs), seeds=[r['seed'] for r in rs])
    w['cosmooth'] = {a: dict(median=float(np.median([r['cosmooth'][a]['U'] for r in rs])),
                             median_obs=float(np.median([r['cosmooth'][a]['U_obs'] for r in rs])),
                             all=[r['cosmooth'][a]['U'] for r in rs]) for a in co_arms}
    w['forecast'] = {a: dict(median=float(np.median([r['forecast'][a]['U'] for r in rs])),
                             median_obs=float(np.median([r['forecast'][a]['U_obs'] for r in rs])),
                             by_h=[float(np.median([r['forecast'][a]['by_h'][h] for r in rs])) for h in range(20)],
                             all=[r['forecast'][a]['U'] for r in rs]) for a in fc_arms}
    d = lambda part, a, b_: tci([r[part][a]['U'] - r[part][b_]['U'] for r in rs])
    w['diff'] = {
        'fc_ss_minus_factor_steps': d('forecast', 'state_space', 'factor_steps'),
        'fc_ss_minus_trial_average': d('forecast', 'state_space', 'trial_average'),
        'fc_avgres_minus_trial_average': d('forecast', 'average_plus_residual', 'trial_average'),
        'fc_avgres_minus_ss': d('forecast', 'average_plus_residual', 'state_space'),
        'co_ss_minus_smooth_factors': d('cosmooth', 'state_space', 'smooth_factors'),
    }
    w['gain_fc'] = float(np.median([1 - r['forecast']['state_space']['U'] for r in rs]))
    w['gain_co'] = float(np.median([r['cosmooth']['smooth_factors']['U'] - r['cosmooth']['state_space']['U'] for r in rs]))
    w['last_value_above_1'] = int(sum(r['forecast']['last_value']['U'] > 1 for r in rs))
    w['dims'] = [r['state_space_dim'] for r in rs]
    w['dim_at_edge'] = int(sum(r['state_space_dim'] == 8 for r in rs))
    w['smooth_factors_choice'] = [r['smooth_factors_choice'] for r in rs]
    w['factor_steps_choice'] = [r['factor_steps_choice'] for r in rs]
    w['rounds'] = [r['state_space_rounds'] for r in rs]
    w['cpu'] = float(sum(r['cpu_s'] for r in rs))
    A[key] = w
out['a'] = A
print('\nExperiment A (medians of U; paired differences: mean [95% t interval])')
for key, w in A.items():
    print(key, 'runs', w['runs'], 'co:', {a: round(v['median'], 4) for a, v in w['cosmooth'].items()})
    print('   fc:', {a: round(v['median'], 4) for a, v in w['forecast'].items()})
    print('   diffs:', {k: [round(v['mean'], 4), round(v['lo'], 4), round(v['hi'], 4)] for k, v in w['diff'].items()})
    print('   dims', w['dims'])
if A:
    main = [k for k in ('0.003/120', '0.01/120', '0.03/120') if k in A]
    line('A1', all(A[k]['diff']['fc_ss_minus_factor_steps']['hi'] < 0 for k in main),
         'forecasting: state-space below factors with fitted steps at every nudge (interval below 0)')
    k3 = '0.03/120'
    if k3 in A:
        a2a = abs(A[k3]['cosmooth']['state_space']['median'] - A[k3]['cosmooth']['smooth_factors']['median']) <= 0.03
        a2b = all(A[k]['gain_fc'] >= 3 * A[k]['gain_co'] for k in main)
        line('A2', a2a and a2b, f'co-smoothing gap at nudge .03 within .03 ({a2a}); forecasting gain at least 3x co-smoothing gain at every nudge ({a2b})')
    line('A3', all(A[k]['last_value_above_1'] == A[k]['runs'] for k in main), 'last value above the flat mean in every run at every nudge')
    line('A4', all(A[k]['diff']['fc_avgres_minus_trial_average']['hi'] < 0 and A[k]['diff']['fc_avgres_minus_ss']['hi'] < 0 for k in main),
         'trial average + residual model below both the trial average and the state-space model at every nudge')
    if '0.003/120' in A:
        g = abs(A['0.003/120']['forecast']['trial_average']['median'] - A['0.003/120']['forecast']['state_space']['median'])
        line('A5', g <= 0.01, f'at nudge .003 the trial average within .01 of the state-space model (gap {g:.4f})')

# ------------------------------------------------------------------ B
B = {}
TRUE_FREE = (0.996672, 0.10472)
for n, sw in [('600', '0.03'), ('200', '0.03'), ('100', '0.03'), ('600', '0.01')]:
    rs = [v for k, v in runs.items() if k.startswith(f'b_{n}_{sw}_')]
    if not rs:
        continue
    g = dict(runs=len(rs))
    for wd in ('free', 'walked'):
        W = [r[wd] for r in rs]
        top = lambda name: [x[name][0] for x in W]            # largest eigenvalue: [shrink, turn]
        e = dict(rotation_score=[x['rotation_score'] for x in W], general_fit=[x['general_fit'] for x in W],
                 whole_trial=top('whole_trial'), plain=top('plain'), residual_model=top('residual_model'),
                 limit=top('limit'), kick_ratio=[x['kick_ratio_2s'] for x in W], kick_ratio_true=[x['kick_ratio_2s_true'] for x in W])
        for kk in (2, 3):
            e[f'instrument_k{kk}'] = top(f'instrument_k{kk}')
            e[f'strength_k{kk}'] = [x[f'strength_k{kk}'] for x in W]
            e[f'pass_k{kk}'] = [s > 3 for s in e[f'strength_k{kk}']]
        e['kick_size_median'] = np.median([x['kick_size'] for x in W], 0).tolist()
        e['avg_path'] = W[0]['avg_path']
        g[wd] = e
    B[f'{n}/{sw}'] = g
out['b'] = B
print('\nExperiment B (largest eigenvalue: shrink, turn per bin)')
for key, g in B.items():
    for wd in ('free', 'walked'):
        e = g[wd]
        med = lambda v: np.round(np.median(np.array(v), 0), 4).tolist()
        print(key, wd, 'rot', med(e['rotation_score']), 'whole', med(e['whole_trial']), 'plain', med(e['plain']),
              'iv2', med(e['instrument_k2']), 'pass2', sum(e['pass_k2']), 'iv3', med(e['instrument_k3']), 'pass3', sum(e['pass_k3']),
              'resid', med(e['residual_model']), 'limit', med(e['limit']), 'kick', med(e['kick_ratio']), 'kick_true', med(e['kick_ratio_true']))
if '600/0.03' in B:
    g = B['600/0.03']; n_ = g['runs']
    line('B1 (check by construction)', all(sum(v >= 0.85 for v in g[wd]['rotation_score']) >= 19 * n_ / 20 for wd in ('free', 'walked')),
         'rotation score at least .85 in both worlds in at least 19 of 20 runs')
    wt = g['walked']['whole_trial']
    k = sum(abs(s - TRUE_FREE[0]) <= 0.01 and abs(t - TRUE_FREE[1]) <= 0.01 for s, t in wt)
    line('B2', k >= 18 * n_ / 20, f'whole-trial model in the walked world reads the free chair within .01: {k} of {n_}')
    pf, pw = g['free']['pass_k2'], g['walked']['pass_k2']
    if sum(pf) >= 15 and sum(pw) >= 15:
        sf = [s for (s, t), p in zip(g['free']['instrument_k2'], pf) if p]
        sw_ = [s for (s, t), p in zip(g['walked']['instrument_k2'], pw) if p]
        tf = np.median([t for (s, t), p in zip(g['free']['instrument_k2'], pf) if p])
        tw = np.median([t for (s, t), p in zip(g['walked']['instrument_k2'], pw) if p])
        ok = np.mean(np.array(sf) >= 0.97) >= 0.9 and np.mean(np.array(sw_) <= 0.95) >= 0.9 and tf >= 0.08 and tw <= 0.03
        line('B3', ok, f'passing runs free {sum(pf)}, walked {sum(pw)}; shrink >= .97 free {np.mean(np.array(sf) >= .97):.2f}, <= .95 walked {np.mean(np.array(sw_) <= .95):.2f}; median turn free {tf:.4f}, walked {tw:.4f}')
    else:
        line('B3', False, f'not read: weak (passing free {sum(pf)}, walked {sum(pw)} of {n_})')
    k = sum(p[0] < i[0] for p, i in zip(g['free']['plain'], g['free']['instrument_k2']))
    line('B4', k >= 19 * n_ / 20, f'plain regression below the instrument in the free chair: {k} of {n_}')
    kf, kw = np.median(g['free']['kick_ratio']), np.median(g['walked']['kick_ratio'])
    line('B5', kf >= 0.8 and kw <= 0.1, f'kick effect after 2 s over its size at 0.1 s: free {kf:.3f}, walked {kw:.3f} (medians)')

# ------------------------------------------------------------------ C
rs = [v for k, v in runs.items() if k.startswith('c_')]
if rs:
    Cc = dict(runs=len(rs))
    for h in ('1s', '3s'):
        Cc[h] = {a: dict(median=float(np.median([r['U_' + h][a] for r in rs])), all=[r['U_' + h][a] for r in rs]) for a in rs[0]['U_' + h]}
        Cc[h + '_diff'] = {f'{a}_minus_linear': tci([r['U_' + h][a] - r['U_' + h]['linear'] for r in rs]) for a in ('switching', 'flow')}
    fp = []
    for r in rs:
        pts = r['flow_fixed_points']
        if pts:
            near = min(pts, key=lambda p: np.hypot(*p['point']))
            fp.append(dict(n=len(pts), shrink=near['eig'][0][0], turn=near['eig'][0][1], point=near['point']))
        else:
            fp.append(dict(n=0, shrink=None, turn=None, point=None))
    Cc['fixed_points'] = fp
    Cc['true_upright_feet'] = rs[0]['true_upright_feet_eig'][0]
    Cc['switch_choice'] = [r['switch_choice'] for r in rs]
    Cc['switch_feet_agreement'] = [r['switch_feet_agreement'] for r in rs]
    Cc['flow_H'] = [r['flow_H'] for r in rs]
    Cc['linear_eig'] = [r['linear_eig'][0] for r in rs]
    Cc['switch_eigs'] = [[e[0] for e in r['switch_eigs']] for r in rs]
    Cc['lab_run'] = dict(seed=rs[0]['seed'], weights=rs[0]['flow_weights'], fixed_points=rs[0]['flow_fixed_points'])
    out['c'] = Cc
    print('\nExperiment C (medians of U)')
    for h in ('1s', '3s'):
        print(h, {a: round(v['median'], 4) for a, v in Cc[h].items()}, {k: [round(v['mean'], 4), round(v['lo'], 4), round(v['hi'], 4)] for k, v in Cc[h + '_diff'].items()})
    n_ = len(rs)
    d3 = Cc['3s_diff']['flow_minus_linear']
    line('C1', d3['hi'] < 0, f"flow network below one linear model at 3 s: mean {d3['mean']:.4f} [{d3['lo']:.4f}, {d3['hi']:.4f}]")
    lim = [r['U_1s']['limit'] for r in rs]
    ok = all(all(r['U_1s'][a] >= 5 * r['U_1s']['limit'] for a in ('linear', 'switching', 'flow')) for r in rs)
    line('C2', ok, 'every fitted model at least 5 times the limit at 1 s, in every run')
    k = sum(1 for f in fp if f['shrink'] is not None and f['shrink'] > 1)
    line('C3', k >= 18 * n_ / 20, f'flow network fixed point unstable: {k} of {n_} (runs without a fixed point: {sum(f["n"] == 0 for f in fp)})')

out['lines'] = [dict(id=l['id'], pass_=l['pass_'], text=l['text']) for l in lines]
tp = os.path.join(here, 'test_popdyn.stdout.txt')
out['test_stdout'] = open(tp, encoding='utf-8').read().rstrip('\n') if os.path.exists(tp) else ''
nr = os.path.join(here, 'not_run.txt')
out['not_run'] = [x.strip() for x in open(nr, encoding='utf-8').read().split('\n') if x.strip()] if os.path.exists(nr) else []
if out['not_run']:
    print('not run, budget:', ', '.join(out['not_run']))
out['cpu_minutes'] = round(sum(r['cpu_s'] for r in runs.values()) / 60, 2)
print(f"\nlines held: {sum(l['pass_'] for l in lines)} of {len(lines)}; processor minutes in final runs: {out['cpu_minutes']}")

if '--no-js' not in sys.argv:
    js = sys.argv[sys.argv.index('--js') + 1] if '--js' in sys.argv else os.path.join(here, '..', '..', '..', 'src', 'learn', 'data', 'neuro-popdyn-results.js')
    def clean(o):
        if isinstance(o, dict):
            return {('pass' if k == 'pass_' else str(k)): clean(v) for k, v in o.items()}
        if isinstance(o, (list, tuple)):
            return [clean(v) for v in o]
        if isinstance(o, (np.floating, float)):
            return None if not np.isfinite(o) else float(o)
        if isinstance(o, (np.integer,)):
            return int(o)
        if isinstance(o, np.bool_):
            return bool(o)
        return o
    with open(js, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// Written by public/learn-code/neuro-popdyn/judge.py from runs.json. Do not edit by hand.\n')
        f.write('export const results = ' + json.dumps(clean(out), separators=(',', ':')) + ';\n')
