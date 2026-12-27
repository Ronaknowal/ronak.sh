"""Judges the success lines fixed before the finals, from forward.json, grid.json and the
inverse-*.json files.  Prints every line as passed or failed, with its numbers; writes judge.json."""
import json, sys
import numpy as np
from scipy import stats
from cablesim import alpha

sys.stdout.reconfigure(encoding='utf-8')
F = json.load(open('forward.json'))
G = json.load(open('grid.json'))
I = {k: json.load(open(f'inverse-{k}.json')) for k in ('S27', 'T27', 'exam2')}
out = {}


def line(key, ok, text):
    out[key] = dict(passed=bool(ok), text=text)
    print(f"{key} {'passed' if ok else 'FAILED'}: {text}")


# L1: area ratio equals the steady ratio within 1e-4 at every place (400 ms window, trapezoid)
worst, worst_q = 0.0, 0.0
for name, c in F['cells'].items():
    for tau in F['taus_ms']:
        ts = np.arange(0, F['window_ms'] + 1e-9, F['dt_ms'])
        cur = alpha(ts, 1.0 / (tau * np.e), tau, 1.0)
        q = F['dt_ms'] * (cur.sum() - 0.5 * (cur[0] + cur[-1]))   # the charge the sampled input carries, pC (trapezoid)
        for s, r in zip(c['sites'], c['by_tau'][str(tau)]['sites']):
            worst = max(worst, abs(r['area_ratio_400'] - s['steady']))
            worst_q = max(worst_q, abs(r['area_ratio_400'] / q - s['steady']))
out['L1_values'] = dict(worst=worst, worst_divided_by_sampled_charge=worst_q)
line('L1', worst < 1e-4, f"largest |area ratio - steady ratio| {worst:.2e} (line 1e-4); divided by the charge the sampled input carries, {worst_q:.2e}")

# L2: far end, steady over peak at least 1.5 for tau_e <= 0.6
far = {}
for name, c in F['cells'].items():
    i = int(np.argmax([s['path_um'] for s in c['sites']]))
    far[name] = {str(t): c['sites'][i]['steady'] / c['by_tau'][str(t)]['sites'][i]['peak_ratio'] for t in F['taus_ms']}
low = min(far[n][t] for n in far for t in ('0.3', '0.6'))
line('L2', low >= 1.5, f"smallest overstatement at tau_e <= 0.6 ms: {low:.3f} (line 1.5); " +
     '; '.join(f"{n} {far[n]['0.3']:.3f}/{far[n]['0.6']:.3f}" for n in far))

# L3: no one-line rule within 1.25 at every place of every cell for tau_e <= 0.6; fitted rule printed
rules = {}
fit_a = {}
c = F['cells']['S27']
for tau in F['taus_ms']:
    x = np.log([s['steady'] for s in c['sites']]); y = np.log([r['peak_ratio'] for r in c['by_tau'][str(tau)]['sites']])
    fit_a[str(tau)] = float((x @ y) / (x @ x))
maxerr = {}
for rule in ('point-neuron rule', 'steady-state rule', 'input-speed rule', 'one-number rule', 'fitted rule'):
    maxerr[rule] = {}
    for name, c in F['cells'].items():
        for tau in F['taus_ms']:
            errs = []
            for s, r in zip(c['sites'], c['by_tau'][str(tau)]['sites']):
                pred = {'point-neuron rule': 1.0, 'steady-state rule': s['steady'], 'input-speed rule': r['speed_ratio'],
                        'one-number rule': s['one_number'], 'fitted rule': s['steady'] ** fit_a[str(tau)]}[rule]
                errs.append(abs(np.log(pred / r['peak_ratio'])))
            maxerr[rule][f"{name}|{tau}"] = dict(max=float(max(errs)), median=float(np.median(errs)),
                                                 within_125=float(np.mean(np.array(errs) < np.log(1.25))))
ok = all(any(maxerr[r][f"{n}|{t}"]['max'] >= np.log(1.25) for n in F['cells'] for t in (0.3, 0.6))
         for r in ('point-neuron rule', 'steady-state rule', 'input-speed rule', 'one-number rule'))
fr = max(maxerr['fitted rule'][f"{n}|{t}"]['max'] for n in ('S10', 'T27') for t in F['taus_ms'])
line('L3', ok, "every one-line rule misses 1.25x somewhere at tau_e <= 0.6 ms; fitted rule (a per tau_e on S27) "
     f"largest |ln| error on S10 and T27 {fr:.3f} (factor {np.exp(fr):.2f})")
out['fit_a'] = fit_a; out['rule_errors'] = maxerr; out['far_overstatement'] = far

# L4: local peak at the tip end >= 5x somatic; conductance 1 nS delivers >= 10 % less per nS than 0.2 nS
L = F['local']['tip end']
rat = L['local_peak_per_pC'] / L['soma_peak_per_pC']
d02 = L['conductance']['0.2']['delivered_pC'] / 0.2; d1 = L['conductance']['1.0']['delivered_pC'] / 1.0
loss = 1 - d1 / d02
line('L4', rat >= 5 and loss >= 0.10, f"tip end local/somatic peak {rat:.2f} (line 5); 1 nS delivers {100*loss:.1f} % less per nS than 0.2 nS (line 10 %)")

# L5-L7 compartments
cases = G['cases']
dl = max(abs(cse['arms']['d_lambda']['soma_err']) for cse in cases)
line('L5', dl <= 0.01, f"d_lambda's largest somatic-peak error {100*dl:.2f} % (line 1 %)")
one = [cse['arms']['one per section']['soma_err'] for cse in cases if cse['x_um'] == 1000.0]
line('L6', min(abs(e) for e in one) > 0.10, "one compartment per section at 1000 um: " + ', '.join(f"{100*e:+.1f} %" for e in one) + " (line 10 %)")
l7 = []
for cse in cases:
    if cse['x_um'] == 1000.0:
        a, b = abs(cse['arms']['d_lambda']['local_err']), abs(cse['arms']['d_lambda, place made a centre']['local_err'])
        l7.append((cse['cell'], cse['tau_ms'], a, b))
line('L7', all(a >= 2 * b for _, _, a, b in l7), "1000 um local-peak error, snapped against centred: " +
     '; '.join(f"{c} {t}: {100*a:.2f} % vs {100*b:.2f} %" for c, t, a, b in l7))
cn = [r for r in G['time_step']['runs'] if r['method'] == 'Crank-Nicolson' and r['dt_ms'] == 0.025][0]
line('L8', max(abs(cn['soma_err']), abs(cn['local_err'])) < 0.001,
     f"Crank-Nicolson at dt 0.025 ms: soma {100*cn['soma_err']:+.3f} %, local {100*cn['local_err']:+.3f} % (line 0.1 %)")
trip = max(max(abs(cse['arms']['tripling check']['soma_err']), abs(cse['arms']['tripling check']['local_err'])) for cse in cases)
out['tripling_worst'] = trip
print(f"   tripling check: largest error {100*trip:.2f} %; runs " + ', '.join(str(cse['tripling_runs']) for cse in cases))


# E3
def med(name, sigma, arm, part='all'):
    return np.array([w['scores'][arm][part]['median'] if w['scores'][arm].get(part) else np.nan
                     for w in I[name]['exam1'][name][str(sigma)]])


def tint(d):
    d = d[~np.isnan(d)]
    m = d.mean(); h = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / np.sqrt(len(d))
    return float(m), float(m - h), float(m + h)


d9 = med('S27', 0.0, 'area read at the soma') - med('S27', 0.0, 'peak read at the soma')
m, lo, hi = tint(d9)
line('L9', hi < 0, f"S27, no noise: area minus peak (median |ln|) {m:+.3f} [{lo:+.3f}, {hi:+.3f}]")
d10 = med('S27', 0.0, 'shape lookup, right cell') - med('S27', 0.0, 'area read at the soma')
m, lo, hi = tint(d10)
line('L10', hi < 0, f"S27, no noise: right-cell lookup minus area {m:+.3f} [{lo:+.3f}, {hi:+.3f}]")
summary = {}
for name in ('S27', 'T27'):
    summary[name] = {}
    for sigma in (0.0, 0.02, 0.05):
        summary[name][str(sigma)] = {}
        arms = I[name]['exam1'][name][str(sigma)][0]['scores'].keys()
        parts = ['all'] + (I[name]['bins'] if sigma > 0 else [])
        for arm in arms:
            summary[name][str(sigma)][arm] = {}
            for p in parts:
                v = med(name, sigma, arm, p)
                ns = [w['scores'][arm][p]['n'] if w['scores'][arm].get(p) else 0 for w in I[name]['exam1'][name][str(sigma)]]
                summary[name][str(sigma)][arm][p] = dict(median_over_worlds=float(np.nanmedian(v)), lo=float(np.nanmin(v)),
                                                         hi=float(np.nanmax(v)), cases=int(sum(ns)))
out['inverse_summary'] = summary
print("L11 and L12 (no direction fixed): median over ten worlds of each world's median |ln|")
for name in ('S27', 'T27'):
    for sigma in ('0.0', '0.02', '0.05'):
        S = summary[name][sigma]
        print(f"  {name} noise {sigma} mV")
        for arm in S:
            print('    ' + f"{arm:38s}" + '  '.join(f"{p}: {S[arm][p]['median_over_worlds']:.3f} (n {S[arm][p]['cases']})" for p in S[arm]))
pairs = {}
for name in ('S27', 'T27'):
    for sigma in (0.0, 0.02, 0.05):
        for a, b in (('area read at the soma', 'peak read at the soma'), ('shape lookup, right cell', 'area read at the soma'),
                     ('shape lookup, wrong cell', 'area read at the soma')):
            pairs[f"{name}|{sigma}|{a} - {b}"] = tint(med(name, sigma, a) - med(name, sigma, b))
out['pairs'] = pairs
for k, v in pairs.items():
    print(f"  {k}: {v[0]:+.3f} [{v[1]:+.3f}, {v[2]:+.3f}]")
out['exam2'] = I['exam2']['exam2']
print("exam 2 (T27, conductance inputs): delivered share", json.dumps(out['exam2']['delivered_share_by_size']))
for fit, res in out['exam2']['fit_on'].items():
    for arm, by in res.items():
        print(f"  fitted on {fit}, {arm}: " + ', '.join(f"{g} nS {v['median']:.3f}" for g, v in by.items()))
json.dump(out, open('judge.json', 'w'), indent=1)
