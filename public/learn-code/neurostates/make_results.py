"""Gathers the saved runs into the data module the page reads (every printed number comes from here).
    python make_results.py <output .js path>
"""
import json
import sys

import numpy as np
from scipy import stats

ARMS = ['running split', 'pupil', 'camera readings', 'population total', 'peer reading',
        'camera + peers', 'linear on true states', 'limit']


def load(name):
    with open(f'runs/{name}.json') as f:
        return json.load(f)


def t_interval(v):
    v = np.asarray(v, float)
    h = stats.t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))
    return dict(mean=float(v.mean()), half=float(h))


def wilson(k, n):
    z = 1.959964
    p = k / n
    c = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return [float(c - h), float(c + h)]


def f1():
    rows = load('f1_main')['rows'] + load('f1_extras')['rows']
    groups = {}
    for r in rows:
        groups.setdefault((r['cells'], r['q_inner'], r['rel'], r['trials']), []).append(r)
    out = []
    for (cells, q, rel, trials), rs in sorted(groups.items()):
        rs = sorted(rs, key=lambda r: r['run'])
        diff = [r['share']['peer reading'] - r['share']['camera readings'] for r in rs]
        out.append(dict(cells=cells, q_inner=q, rel=rel, trials=trials, worlds=len(rs),
                        median={a: float(np.median([r['share'][a] for r in rs])) for a in ARMS},
                        every={a: [round(r['share'][a], 5) for r in rs] for a in ARMS},
                        peers_minus_camera=t_interval(diff), peers_lead=int(sum(d > 0 for d in diff))))
    alphas = {}
    for r in rows:
        for a, v in r['alpha'].items():
            for x in v:
                alphas.setdefault(a, {}).setdefault(str(x), 0)
                alphas[a][str(x)] += 1
    return dict(rows=out, alphas=alphas, check=load('f1_check')['rows'][0]['largest_difference'],
                lab={k: [round(v, 3) for v in vals] for k, vals in load('f1_lab')['rows'][0].items()})


def f2():
    d = load('f2_wirings')
    out = []
    for c in d['cases']:
        runs = c['runs']
        lags = [r['lag'] for r in runs]
        row = dict(wiring=c['wiring'], tau_f=c['tau_f'], tau_y=c['tau_y'], kind=c['kind'], weight=c['weight'],
                   corr=[r['corr'] for r in runs], lag=lags, set_slope=[r['set_slope'] for r in runs],
                   example=dict(scatter=runs[0]['scatter'], set_scatter=runs[0]['set_scatter'],
                                correlogram=runs[0]['correlogram']))
        slower = 'cell' if c['tau_y'] > c['tau_f'] else 'camera' if c['tau_f'] > c['tau_y'] else 'neither'
        if c['wiring'] == 'A':
            follows = sum(1 for g in lags if (g > 0 if slower == 'cell' else g < 0 if slower == 'camera' else g == 0))
            row['slower'] = slower
            row['lag_follows_slower'] = follows
            row['lag_follows_interval'] = wilson(follows, len(lags))
        if 'face_var' in runs[0]:
            row['face_var'] = [r['face_var'] for r in runs]
            row['face_var_silenced'] = [r['face_var_silenced'] for r in runs]
        out.append(row)
    return out


def f3():
    d = load('f3_regress_out')
    cells = ['lick-only', 'grating', 'decision', 'uninstructed']
    out = []
    for cell in cells:
        rs = [r for r in d['runs'] if r['cell'] == cell]
        arms = list(rs[0]['coef'])
        out.append(dict(cell=cell, truth=d['truths'][cell],
                        coef={a: dict(median=float(np.median([r['coef'][a] for r in rs])),
                                      sd=float(np.std([r['coef'][a] for r in rs], ddof=1)),
                                      interval=t_interval([r['coef'][a] for r in rs]),
                                      every=[r['coef'][a] for r in rs]) for a in arms},
                        se_median={a: float(np.median([r['se'][a] for r in rs])) for a in rs[0]['se']},
                        shares={k: float(np.median([r['shares'][k] for r in rs])) for k in rs[0]['shares']}))
    conf = [dict(rel=c['rel'], corr=c['corr'], formula_share=c['formula_share'], formula_coef=c['formula_coef'],
                 adjusted_mean=float(np.mean([v['adjusted'] for v in c['runs']])),
                 unadjusted_mean=float(np.mean([v['unadjusted'] for v in c['runs']]))) for c in d['confound']]
    return dict(cells=out, confound=conf)


def f4():
    rows = ['tau0', 'tau2', 'tau5', 'tau20', 'tau100', 'trend', 'walk', 'coupled']
    return [{k: v for k, v in load(f'f4_{r}').items() if k != 'examples'} for r in rows]


def budget():
    total = load('f1_main')['cpu_seconds'] + load('f1_extras')['cpu_seconds'] + load('f1_lab')['cpu_seconds']
    total += load('f2_wirings')['cpu_seconds'] + load('f3_regress_out')['cpu_seconds']
    total += sum(r['cpu_seconds'] for r in f4())
    return total


def main(path):
    res = dict(F1=f1(), F2=f2(), F3=f3(), F4=f4(), figures=load('figure_data'), cpu_seconds=budget())
    text = '/* Generated by public/learn-code/neurostates/make_results.py from runs/*.json. Do not edit. */\n'
    text += 'export const results = ' + json.dumps(res, separators=(',', ':')) + ';\n'
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print(f'wrote {path}: {len(text) // 1024} kB; finals used {res["cpu_seconds"]:.0f} processor seconds')


if __name__ == '__main__':
    main(sys.argv[1])
