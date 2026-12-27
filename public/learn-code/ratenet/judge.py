"""Judge the success lines of research.md (section 6) from the saved final runs.
Reads finals-par-*.json, finals-osc-*.json, finals-step-*.json, finals-ring.json, finals-half.json
(and finals-bal.json, printed only). Writes judge.json and prints every line."""
import json, glob
import numpy as np

T975_3 = 3.182446305284263  # t quantile, 3 degrees of freedom (4 paired seeds)
out = {}

# ---------------------------------------------------------------- E-par
par = sorted(sum((json.load(open(f)) for f in glob.glob('finals-par-*.json')), []),
             key=lambda r: (r['dV_EE'], r['dV_IE'], r['mu_ext_E']))
rows = []
for r in par:
    d = np.array([x['drive'][1] - x['base'][1] for x in r['runs']])
    m, se = d.mean(), d.std(ddof=1) / np.sqrt(len(d))
    lo, hi = m - T975_3 * se, m + T975_3 * se
    base = np.array([x['base'] for x in r['runs']]).mean(axis=0)
    own, outn = r['own_noise'], r['outside_noise']
    rows.append(dict(dV_EE=r['dV_EE'], dV_IE=r['dV_IE'], mu_ext_E=r['mu_ext_E'], dR_I=float(m), ci=[float(lo), float(hi)],
                     settled=bool(lo > 0 or hi < 0), network_rates=base.tolist(),
                     dR_E=float(np.mean([x['drive'][0] - x['base'][0] for x in r['runs']])),
                     own=own['dR'][1], outside=outn['dR'][1], weights_only=r['weights_only_dR'][1],
                     hand=r['hand_dR_I'], carried=r['carried_dR_I'], carried_from=r['carried_from'],
                     gamma_E=own['gamma_E'], gamma_E_mean_only=own['gamma_E_mean_only'], cls=own['cls'],
                     own_rates=own['R'], outside_rates=outn['R'], runaway=bool(base[0] > 100)))
arms = ['own', 'outside', 'weights_only', 'hand', 'carried']
settled = [x for x in rows if x['settled'] and not x['runaway']]
sign_right = {a: int(sum(np.sign(x[a]) == np.sign(x['dR_I']) for x in settled)) for a in arms}
rms = {a: float(np.sqrt(np.mean([(x[a] - x['dR_I']) ** 2 for x in rows]))) for a in arms}
rms['no change'] = float(np.sqrt(np.mean([x['dR_I'] ** 2 for x in rows])))
def rel(x, which):
    return [abs(x[which][k] / x['network_rates'][k] - 1) for k in (0, 1)]
med_own = [float(np.median([rel(x, 'own_rates')[k] for x in rows])) for k in (0, 1)]
med_out = [float(np.median([rel(x, 'outside_rates')[k] for x in rows])) for k in (0, 1)]
dev = par[0]['dev_mean_rates']
med_dev = [float(np.median([abs(dev[k] / x['network_rates'][k] - 1) for x in rows])) for k in (0, 1)]
own_better = sum(np.mean(rel(x, 'own_rates')) < np.mean(rel(x, 'outside_rates')) for x in rows)
falls = [x for x in settled if x['dR_I'] < 0]; rises = [x for x in settled if x['dR_I'] > 0]
L1 = bool(sign_right['own'] == len(settled) and len(settled) >= 10)
L2 = bool(rms['own'] < min(rms['weights_only'], rms['outside'], rms['carried']))
L3 = bool(max(med_own) <= 0.20 and own_better >= 12)
out['par'] = dict(rows=rows, n_settled=len(settled), n_falls=len(falls), n_rises=len(rises), sign_right=sign_right, rms=rms,
                  median_rel_err_own=med_own, median_rel_err_outside=med_out, median_rel_err_dev_mean=med_dev,
                  own_better_rates_count=int(own_better),
                  check_hand_wrong_on_falls=bool(all(x['hand'] > 0 for x in falls)),
                  check_weights_only_wrong_on_rises=bool(all(x['weights_only'] < 0 for x in rises)))
print(f"E-par: settled {len(settled)} of {len(rows)} ({len(falls)} falls, {len(rises)} rises); sign right {sign_right}")
print(f"  rms of dR_I (Hz): {json.dumps({k: round(v, 4) for k, v in rms.items()})}")
print(f"  steady rates, median |relative error| E, I: own {np.round(med_own, 4)}, outside {np.round(med_out, 4)}, development mean {np.round(med_dev, 4)}; own better in {own_better} of 16")
print(f"  L1 {'passed' if L1 else 'failed'}; L2 {'passed' if L2 else 'failed'}; L3 {'passed' if L3 else 'failed'}")
print(f"  checks: hand wrong on every settled fall {out['par']['check_hand_wrong_on_falls']}; weights-only wrong on every settled rise {out['par']['check_weights_only_wrong_on_rises']}")
for x in rows:
    print(f"  dV_EE {x['dV_EE']} dV_IE {x['dV_IE']} mu {x['mu_ext_E']}: dR_I {x['dR_I']:+.3f} [{x['ci'][0]:+.3f}, {x['ci'][1]:+.3f}] {'settled' if x['settled'] else 'not settled'} | own {x['own']:+.3f} outside {x['outside']:+.3f} weights {x['weights_only']:+.3f} hand {x['hand']:+.3f} carried {x['carried']:+.3f} | Gamma_E {x['gamma_E']:.3f} (mean only {x['gamma_E_mean_only']:.3f}) | rates net {x['network_rates'][0]:.2f} {x['network_rates'][1]:.2f} own {x['own_rates'][0]:.2f} {x['own_rates'][1]:.2f} outside {x['outside_rates'][0]:.2f} {x['outside_rates'][1]:.2f}")

# ---------------------------------------------------------------- E-osc
osc = {}
L4 = True
for f in sorted(glob.glob('finals-osc-*.json')):
    rs = json.load(open(f)); dv = rs[0]['dV_EE']
    taus = [r['tau_syn_I'] for r in rs]
    mi = next((i for i, r in enumerate(rs) if r['model_unstable']), None)
    ni = next((i for i, r in enumerate(rs) if r['network_oscillating']), None)
    ok = (mi is None and ni is None) or (mi is not None and ni is not None and abs(mi - ni) <= 1)
    L4 = L4 and ok
    osc[str(dv)] = dict(taus=taus, model_first=None if mi is None else taus[mi], network_first=None if ni is None else taus[ni], ok=ok,
                        rows=[dict(tau=r['tau_syn_I'], max_re=max(e[0] for e in r['eig_per_s']), linear_hz=r['linear_hz'], cls=r['cls'],
                                   sd=[s['sd_ratio'] for s in r['sims']], peak=[s['peak_hz'] for s in r['sims']],
                                   rates=[s['rates'] for s in r['sims']], model_R=r['model_R']) for r in rs])
    print(f"E-osc dV_EE {dv}: model first unstable at {osc[str(dv)]['model_first']} ms, network first oscillating at {osc[str(dv)]['network_first']} ms -> {'ok' if ok else 'miss'}")
    for r in osc[str(dv)]['rows']:
        print(f"  tau {r['tau']}: max Re {r['max_re']:+.1f}/s {r['cls']} linear {r['linear_hz']:.1f} Hz | net sd ratio {np.round(r['sd'], 2)} peak {r['peak']} Hz")
print(f"  L4 {'passed' if L4 else 'failed'}")
out['osc'] = osc

# ---------------------------------------------------------------- E-step
step = {}
for f in sorted(glob.glob('finals-step-*.json')):
    r = json.load(open(f)); step[str(r['sigma'])] = {k: v for k, v in r.items() if not k.startswith('trace')}
    print(f"E-step sigma {r['sigma']}: up no lag {r['up']['rms_no_lag']:.3f} tau_m {r['up']['rms_tau_m']:.3f} fitted tau {r['up']['tau_fit']} ({r['up']['rms_fit']:.3f}); down no lag {r['down']['rms_no_lag']:.3f} tau_m {r['down']['rms_tau_m']:.3f} with up's tau {r['down']['rms_with_up_tau']:.3f}")
s5 = step.get('5.0')
L5 = bool(s5 and s5['up']['rms_no_lag'] < s5['up']['rms_tau_m'] and s5['down']['rms_no_lag'] < s5['down']['rms_tau_m'] and s5['up']['tau_fit'] < 10.0)
print(f"  L5 {'passed' if L5 else 'failed'}")
out['step'] = step

# ---------------------------------------------------------------- E-ring and the line attractor
ring = json.load(open('finals-ring.json'))
cell = {(c['unevenness'], c['noise']): c for c in ring['cells']}
L6 = bool(cell[(0.0, 0.05)]['median_abs_drift_10s'] < 2 and cell[(0.02, 0.0)]['median_abs_drift_10s'] > 10 and ring['rival']['share_02s'] < 0.05)
for c in ring['cells']:
    print(f"E-ring unevenness {c['unevenness']} noise {c['noise']}: median |drift| at 10 s {c['median_abs_drift_10s']:.2f} deg; max {max(c['abs_drift_10s']):.1f}")
print(f"  rival (no recurrence): bump at 0.2 s is {ring['rival']['share_02s']:.4f} of its cue-end size")
line_ok = all(abs(l['tau_eff_measured'] / l['tau_eff_formula'] - 1) < 0.01 for l in ring['line'])
for l in ring['line']:
    print(f"  line attractor Gamma_E {l['gamma_E']}: tau_eff formula {l['tau_eff_formula']:.2f} ms, measured {l['tau_eff_measured']:.2f} ms")
print(f"  L6 {'passed' if L6 else 'failed'}; line check {'passed' if line_ok else 'failed'}")
out['ring'] = dict(cells=[{k: v for k, v in c.items()} for c in ring['cells']], rival=ring['rival'], line=ring['line'], line_ok=line_ok)

# ---------------------------------------------------------------- L7 half step
half = json.load(open('finals-half.json'))
L7 = True; hrows = []
for h in half['net']:
    full = next(x for x in par if x['dV_EE'] == h['dV_EE'] and x['dV_IE'] == 0.6 and x['mu_ext_E'] == 19.0)
    f0 = next(x for x in full['runs'] if x['seed'] == 2401)
    d_full, d_half = f0['drive'][1] - f0['base'][1], h['drive'][1] - h['base'][1]
    moved = [abs(h['base'][k] / f0['base'][k] - 1) for k in (0, 1)]
    ok = bool(np.sign(d_full) == np.sign(d_half) and max(moved) < 0.08)
    L7 = L7 and ok
    hrows.append(dict(dV_EE=h['dV_EE'], dR_I_full=d_full, dR_I_half=d_half, moved=moved, ok=ok))
    print(f"L7 dV_EE {h['dV_EE']}: dR_I {d_full:+.3f} (dt 0.1) {d_half:+.3f} (dt 0.05); steady rates moved {np.round(moved, 4)}")
for c in half['cells']:
    print(f"  cells dt {c['dt']} mu {c['mu']}: E sim {c['sim_E']:.2f} formula {c['formula_E']:.2f}; I sim {c['sim_I']:.2f} formula {c['formula_I']:.2f}")
print(f"  L7 {'passed' if L7 else 'failed'}")
out['half'] = dict(rows=hrows, cells=half['cells'])

try:
    out['bal'] = json.load(open('finals-bal.json'))
    for b in out['bal']:
        print(f"E-bal x{b['f']} tau_syn_I {b['tau_syn_I']}: rates {np.round(b['rates'], 2)} weights-only {np.round(b['weights_only'], 2)} | ext {b['ext_E']:.1f} exc {b['exc_onto_E']:.1f} inh {b['inh_onto_E']:.1f} net {b['net']:.1f} mV | CV {b['cv_median']}")
except FileNotFoundError:
    pass

out['lines'] = dict(L1=L1, L2=L2, L3=L3, L4=L4, L5=L5, L6=L6, L7=L7, line=line_ok)
json.dump(out, open('judge.json', 'w'), indent=1)
