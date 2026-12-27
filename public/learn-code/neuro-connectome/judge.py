"""Reads runs.json and hub.json, prints every table of the lesson and judges the success lines fixed before the
final runs (judge.stdout.txt), and writes the page's results module src/learn/data/neuro-connectome-results.js.
Usage: python judge.py            (from this folder; writes ../../../src/learn/data/neuro-connectome-results.js)
"""
import json, os, sys
import numpy as np
from scipy import stats

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_JS = os.environ.get('JUDGE_OUT_JS') or os.path.join(HERE, '..', '..', '..', 'src', 'learn', 'data', 'neuro-connectome-results.js')
SCORES = ['corr', 'rise', 'fall', 'rise_unexpected']
ARMS = ['one hop', 'walks', 'bare map', 'map + rates', 'map + half rates', 'shuffled map + rates', 'training average',
        'look-up', 'blend', 'map + rates re-measured', 'limit, training state']

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

runs = json.load(open(os.path.join(HERE, 'runs.json')))
hub = json.load(open(os.path.join(HERE, 'hub.json')))
by = {}
for r in runs:
    by.setdefault(r['cond'], []).append(r)
for c in by:
    by[c].sort(key=lambda r: r['seed'])


def col(cond, arm, i):
    return np.array([r['res'][arm][i] for r in by[cond]], float)


def tint(d):
    d = np.asarray(d, float); n = len(d)
    m = float(d.mean()); h = float(stats.t.ppf(0.975, n - 1) * d.std(ddof=1) / np.sqrt(n))
    return dict(mean=m, lo=m - h, hi=m + h, n=n, share_pos=float(np.mean(d > 0)))


summary = {}
for cond, rs in by.items():
    s = dict(runs=len(rs), seeds=[r['seed'] for r in rs], arms={})
    for arm in ARMS:
        s['arms'][arm] = {sc: dict(median=float(np.median(col(cond, arm, i))), all=col(cond, arm, i).tolist())
                          for i, sc in enumerate(SCORES)}
    s['share_rise'] = float(np.median([r['share_rise'] for r in rs]))
    s['share_fall'] = float(np.median([r['share_fall'] for r in rs]))
    s['rest_active'] = float(np.median([r['rest_active'] for r in rs]))
    s['rest_moved'] = float(np.median([r['rest_moved'] for r in rs]))
    s['call_changed'] = float(np.median([r['call_changed'] for r in rs]))
    s['cpu_s'] = float(sum(r['cpu'] for r in rs))
    s['edges'] = {k: int(sum(r['edges'][k] for r in rs)) for k in rs[0]['edges']}
    s['settings'] = {k: [r['settings'][k] for r in rs] for k in rs[0]['settings']}
    s['blend'] = [r['blend'] for r in rs]
    summary[cond] = s

M = lambda cond, arm, sc='corr': summary[cond]['arms'][arm][sc]['median']
D = lambda cond, a, b, i=0: tint(col(cond, a, i) - col(cond, b, i))
diffs = {
    'base: map + rates − bare map': D('base', 'map + rates', 'bare map'),
    'base: map + rates − walks': D('base', 'map + rates', 'walks'),
    'base: bare map − walks': D('base', 'bare map', 'walks'),
    'base: walks − one hop': D('base', 'walks', 'one hop'),
    'base: map + rates − shuffled map + rates': D('base', 'map + rates', 'shuffled map + rates'),
    'base: look-up − map + rates (rise area)': D('base', 'look-up', 'map + rates', 1),
    'base: training average − map + rates (rise area)': D('base', 'training average', 'map + rates', 1),
    'base: map + rates − look-up': D('base', 'map + rates', 'look-up'),
    'base: blend − map + rates': D('base', 'blend', 'map + rates'),
    'base: blend − look-up': D('base', 'blend', 'look-up'),
    'base: blend − look-up (rise area)': D('base', 'blend', 'look-up', 1),
    'base: map + rates − map + half rates': D('base', 'map + rates', 'map + half rates'),
    'base: map + half rates − bare map': D('base', 'map + half rates', 'bare map'),
    'err_realistic: map + rates − bare map': D('err_realistic', 'map + rates', 'bare map'),
    'err_realistic: map + half rates − bare map': D('err_realistic', 'map + half rates', 'bare map'),
    'state03: map + rates re-measured − map + rates': D('state03', 'map + rates re-measured', 'map + rates'),
    'state06: map + rates re-measured − map + rates': D('state06', 'map + rates re-measured', 'map + rates'),
}
# paired by seed with the base runs of the same seeds (the world is the same; only the map's errors differ)
base10 = {r['seed']: r for r in by['base']}
def paired_drop(cond, arm='map + rates'):
    d = [base10[r['seed']]['res'][arm][0] - r['res'][arm][0] for r in by[cond]]
    return tint(d), float(np.median(d))
drops = {c: {arm: paired_drop(c, arm) for arm in ['map + rates', 'map + half rates', 'bare map', 'walks']}
         for c in ['err_miss12', 'err_miss25', 'err_false1', 'err_sign6', 'err_realistic', 'err_heavy']}

lines = []
def line(lid, text, ok, detail):
    lines.append(dict(id=lid, text=text, pass_=bool(ok), detail=detail))

d = diffs['base: map + rates − bare map']
line('A1', 'map + rates above the bare map in correlation at base (interval excludes 0)', d['lo'] > 0, d)
g = M('base', 'bare map') - M('base', 'walks')
line('A2', '|bare map − walks| ≤ .03 (median correlation) at base', abs(g) <= 0.03, dict(gap=g))
g = M('base', 'map + rates') - M('base', 'shuffled map + rates')
line('A3', 'shuffled map + rates below map + rates by ≥ .30 (median correlation) at base', g >= 0.30, dict(gap=g))
d = diffs['base: look-up − map + rates (rise area)']
line('A4', 'look-up above map + rates on the rise area at base (interval excludes 0)', d['lo'] > 0, d)
d1, d2 = diffs['base: blend − map + rates'], diffs['base: blend − look-up']
line('A5', 'blend above map + rates and above the look-up in correlation at base (both intervals exclude 0)',
     d1['lo'] > 0 and d2['lo'] > 0, dict(vs_rates=d1, vs_lookup=d2))
g1 = M('spread0_gap', 'map + rates') - M('spread0_gap', 'bare map')
g2 = M('spread05_nogap', 'map + rates') - M('spread05_nogap', 'bare map')
line('A6', 'spread 0 with gap junctions: bare map within .05 of map + rates; spread 0.5 without: bare map at least .2 below',
     abs(g1) <= 0.05 and g2 >= 0.2, dict(spread0_gap=g1, spread05_nogap=g2))
dr, med_drop = drops['err_realistic']['map + rates']
d = diffs['err_realistic: map + rates − bare map']
line('B1', 'realistic errors cost map + rates < .10 (median paired drop) and map + rates stays above the bare map (interval excludes 0)',
     med_drop < 0.10 and d['lo'] > 0, dict(median_drop=med_drop, vs_bare=d))
lt = M('state03', 'limit, training state')
line('C1', 'state 0.3: the true network simulated in the training state below .5 correlation (median)', lt < 0.5, dict(median=lt))
d = diffs['state03: map + rates re-measured − map + rates']
line('C2', 'state 0.3: rates re-measured in the test state above training-state rates (interval excludes 0)', d['lo'] > 0, d)
g12 = [r for r in hub['grid'] if r['tau_slow'] == 1.2]
nf, ns = sum(r['call'] == 'fast' for r in g12), sum(r['call'] == 'slow' for r in g12)
line('D1', 'hub: at least one setting follows the fast rhythm (share > .8) and one the slow (share > .8), wiring unchanged',
     nf > 0 and ns > 0, dict(fast=nf, slow=ns, points=len(g12)))

dtc = {}
if 'base_dt05' in by:
    r05 = by['base_dt05'][0]; r1 = base10[r05['seed']]
    dtc = {arm: [r05['res'][arm][i] - r1['res'][arm][i] for i in range(4)] for arm in ARMS}

fmt = lambda v: f'{v:.3f}'
print('Whole-Brain Emulation & Connectomics: final runs (seeds 3501 to 3520 at base, 3501 to 3510 elsewhere)')
print('Scores per run: mean over 12 test stimulations of the correlation (predicted vs true rate change, 100 cells) and')
print('ROC areas (rises > 1 Hz; falls > 1 Hz; rises among cells the look-up expects not to move). Medians over runs.\n')
for cond, s in summary.items():
    print(f'== {cond}: {s["runs"]} runs, cpu {s["cpu_s"]:.0f} s; share rising {fmt(s["share_rise"])}, falling {fmt(s["share_fall"])}, active at rest {fmt(s["rest_active"])}'
          + (f', rest moved {fmt(s["rest_moved"])}, calls changed {fmt(s["call_changed"])}' if cond.startswith('state') else ''))
    for arm in ARMS:
        a = s['arms'][arm]
        print(f'   {arm:26s} corr {fmt(a["corr"]["median"])}  rise {fmt(a["rise"]["median"])}  fall {fmt(a["fall"]["median"])}  unexpected {fmt(a["rise_unexpected"]["median"])}')
    print('   grid-edge choices:', s['edges'])
print('\n== every base run, correlation')
for arm in ARMS:
    print(f'   {arm:26s}', ' '.join(f'{v:.2f}' for v in summary['base']['arms'][arm]['corr']['all']))
print('\n== paired differences (95% t interval over runs)')
for k, v in diffs.items():
    print(f'   {k:52s} {v["mean"]:+.3f} ({v["lo"]:+.3f} to {v["hi"]:+.3f}), positive in {v["share_pos"]:.2f} of {v["n"]}')
print('\n== drop in correlation from the exact map, paired by seed with base (median; 95% t interval of the mean)')
for c, v in drops.items():
    print(f'   {c:14s}', '; '.join(f'{arm} {m:+.3f} ({t["lo"]:+.3f} to {t["hi"]:+.3f})' for arm, (t, m) in v.items()))
if dtc:
    print('\n== dt 0.5 ms minus dt 1 ms, world 3501 (corr, rise, fall, unexpected)')
    for arm, v in dtc.items():
        print(f'   {arm:26s}', ' '.join(f'{x:+.4f}' for x in v))
print('\n== the five-cell circuit (hub.json)')
for tau in sorted({r['tau_slow'] for r in hub['grid']}):
    rs = [r for r in hub['grid'] if r['tau_slow'] == tau]
    print(f'   slow tiring {tau} s: periods fast {1 / rs[0]["f_fast"]:.3f} s, slow {1 / rs[0]["f_slow"]:.3f} s; calls',
          {c: sum(r['call'] == c for r in rs) for c in ['fast', 'slow', 'mixed', 'steady']})
print('   dt 0.5 ms check:', len(hub['dt_check']), 'points,', len(hub['dt_changed']), 'calls changed')
print('\n== success lines')
for l in lines:
    print(f'   {l["id"]} {"held" if l["pass_"] else "FAILED"}: {l["text"]}')
cpu = sum(s['cpu_s'] for s in summary.values())
print(f'\nprocessor time of the saved runs: {cpu / 60:.1f} min')

res = dict(summary=summary, diffs=diffs, drops={c: {a: dict(t=t, median=m) for a, (t, m) in v.items()} for c, v in drops.items()},
           lines=[dict(id=l['id'], text=l['text'], pass_=l['pass_'], detail=l['detail']) for l in lines], dt_check=dtc,
           hub=dict(grid=hub['grid'], dt_check_points=len(hub['dt_check']), dt_changed=hub['dt_changed']), cpu_minutes=round(cpu / 60, 1))
with open(OUT_JS, 'w', encoding='utf-8') as f:
    f.write('// Written by public/learn-code/neuro-connectome/judge.py from runs.json and hub.json. Do not edit by hand.\n')
    f.write('export const results = ' + json.dumps(res, separators=(',', ':')) + ';\n')
