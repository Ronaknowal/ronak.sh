"""Merge the four final runs into the page's data module, src/learn/data/oscillations-results.js.
Every number the page prints is read from that module; nothing is typed by hand.
Run from this folder after f1-f4:  python -B make_results.py"""
import json
import pathlib
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
load = lambda name: json.loads((HERE / "runs" / name).read_text(encoding="utf-8"))
f1, f2 = load("f1_regimes_T60s_dt0.1_runs20.json"), load("f2_locking_T30s_runs20.json")
f3, f4 = load("f3_confounds_runs20.json"), load("f4_behaviour_exp400.json")
r6 = lambda v: float(np.round(v, 6))
med = lambda v: r6(np.median(v))


def tint(v):
    """Mean and half-width of a 95 % t interval over runs (Student t, n - 1 degrees of freedom)."""
    from scipy import stats
    v = np.asarray(v, float)
    h = stats.t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))
    return dict(mean=r6(v.mean()), half=r6(h))


def wilson(k, n):
    z = 1.959964
    p = k / n
    c = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return [r6(c - h), r6(c + h)]


# ---------------------------------------------------------------- F1
F1 = dict(runs=f1['runs'], T_s=f1['T_ms'] / 1000, dt_ms=f1['dt_ms'], a=[], b=[], halving=f1['halving'])
for row in f1['a']:
    keys = ('f_peak', 'peak_ratio', 'env_cv', 'share6', 'cycles_kept')
    rec = dict(mu=row['mu_ext_E'], sigma=row['sigma'], kind=row['regime'][0]['kind'], f_lin=r6(row['regime'][0]['f_lin']),
               re=r6(row['regime'][0]['re_per_s']))
    for k in keys:
        rec[k] = [r6(q[k]) for q in row['runs']]
        rec['rival_' + k] = [r6(q['rival'][k]) for q in row['runs']]
    rec['env_cv_20s'] = [r6(q['env_cv_20s']) for q in row['runs']]
    rec['pole_radius'] = [r6(q['rival']['pole_radius']) for q in row['runs']]
    rec['spectrum'] = {k: [float(f'{v:.4g}') for v in row['spectrum_run1'][k]] for k in ('f', 'P', 'P_rival')}
    rec['trace'] = row['trace_run1']
    rec['envelope'] = row['envelope_run1']
    F1['a'].append(rec)
for row in f1['b']:
    F1['b'].append(dict(mu=row['mu_ext_E'], tau_I=row['tau_I'], kind=row['regime'][0]['kind'],
                        f_lin=r6(row['regime'][0]['f_lin']), f_peak=[r6(q['f_peak']) for q in row['runs']],
                        env_cv=[r6(q['env_cv']) for q in row['runs']]))

# ---------------------------------------------------------------- F2
F2 = dict(weights=f2['weights'], tuning=f2['tuning'], check=f2['check'], n_pulses=f2['n_pulses'], null95=r6(f2['null95']),
          rows=[], lab=f2['lab'])
for row in f2['rows']:
    runs = row['runs']
    F2['rows'].append(dict(wiring=row['wiring'], pulses=row['pulses'],
                           plv=[r6(q['plv']) for q in runs], lag=[r6(q['lag_ms']) for q in runs],
                           f_A=[q['f_A'] for q in runs], f_B=[q['f_B'] for q in runs],
                           B10=[r6(q['B_after']['10']) for q in runs], B20=[r6(q['B_after']['20']) for q in runs],
                           B40=[r6(q['B_after']['40']) for q in runs], sham=[r6(q['B_sham']) for q in runs],
                           A20=[r6(q['A_after']) for q in runs],
                           above20=int(sum(q['B_after']['20'] > f2['null95'] for q in runs)),
                           above20_ci=wilson(int(sum(q['B_after']['20'] > f2['null95'] for q in runs)), len(runs))))

# ---------------------------------------------------------------- F3
F3 = dict(conditions=f3['conditions'], true_ppc=f3['true_ppc'], noise={}, field={}, small={})
conds = list(f3['conditions'])
for nz in ('1.0', '4.0'):
    d = {}
    for c in conds:
        e = dict(N=[q['spike_field'][nz][c]['N'] for q in f3['runs']])
        for m in ('plv', 'ppc', 'sfc'):
            e[m] = [r6(q['spike_field'][nz][c][m]) for q in f3['runs']]
            if c != 'base':
                ratio = [q['spike_field'][nz][c][m] / q['spike_field'][nz]['base'][m] for q in f3['runs']]
                e[m + '_ratio'] = [r6(v) for v in ratio]
                e[m + '_ratio_t'] = tint(ratio)
        if c != 'base':
            mr = [q['spike_field'][nz][c]['matched']['ppc'] / q['spike_field'][nz][c]['matched']['ppc_base'] for q in f3['runs']]
            e['matched_ratio'] = [r6(v) for v in mr]
            e['matched_ratio_t'] = tint(mr)
            e['matched_trials'] = [q['spike_field'][nz][c]['matched']['trials'] for q in f3['runs']]
            e['matched_spikes'] = [q['spike_field'][nz][c]['matched']['spikes'] for q in f3['runs']]
        d[c] = e
    F3['noise'][nz] = d
    F3['small'][nz] = {k: dict(plv=[r6(q['spike_field'][nz]['small'][k]['plv']) for q in f3['runs']],
                               ppc=[r6(q['spike_field'][nz]['small'][k]['ppc']) for q in f3['runs']])
                       for k in f3['runs'][0]['spike_field'][nz]['small']}
for c in ('base', 'power +69%', 'link 0.5'):
    F3['field'][c] = dict(coherence=[r6(q['field_field'][c]['coherence']) for q in f3['runs']],
                          transfer=[r6(q['field_field'][c]['transfer']) for q in f3['runs']])
for c in ('power +69%', 'link 0.5'):
    F3['field'][c]['coherence_diff_t'] = tint([q['field_field'][c]['coherence'] - q['field_field']['base']['coherence'] for q in f3['runs']])
    F3['field'][c]['transfer_diff_t'] = tint([q['field_field'][c]['transfer'] - q['field_field']['base']['transfer'] for q in f3['runs']])

# ---------------------------------------------------------------- F4
F4 = dict(experiments=f4['experiments'], nulls=f4['nulls'], delays_ms=f4['delays_ms'], rows=[])
for row in f4['rows']:
    n = f4['experiments']
    F4['rows'].append(dict(row=row['row'], sd=row['sd'], rho_AR=row['rho_AR'], rhythm=row['rhythm'],
                           called=row['called'],
                           called_ci={t: wilson(round(row['called'][t] * n), n) for t in row['called']},
                           example=row['example_curve']))
from scipy import stats
lo, hi = stats.binom.ppf(0.025, 400, 0.05), stats.binom.ppf(0.975, 400, 0.05)
F4['band'] = [r6(lo / 400), r6(hi / 400)]

cpu = sum(x['cpu_seconds'] for x in (f1, f2, f3, f4))
results = dict(F1=F1, F2=F2, F3=F3, F4=F4, cpu_seconds=r6(cpu))
text = ("/* Generated by public/learn-code/oscillations/make_results.py from the four final runs. Do not edit. */\n"
        "export const results = " + json.dumps(results, separators=(',', ':')) + ";\n")
(ROOT / "src" / "learn" / "data" / "oscillations-results.js").write_text(text, encoding="utf-8")
print(f"wrote src/learn/data/oscillations-results.js ({len(text) / 1024:.0f} kB); processor s of the finals {cpu:.0f}")
