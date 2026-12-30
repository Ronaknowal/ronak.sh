"""Ties the numbers of the lesson Firing-Rate Models and Recurrent Network Dynamics to their sentences.
Reads the saved runs (public/learn-code/ratenet/finals.json) and the rendered text of the built page
(rendered-page.txt in this folder, saved from the browser), recomputes each number from raw values,
rounds once as the page does, and looks for the sentence fragment; also checks statements about the
results. Exit status 1 on any failure. Writes nothing. Run: python check_claims.py"""
import json, os, re, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, '..', '..', '..', '..', 'public', 'learn-code', 'ratenet', 'finals.json'), encoding='utf-8'))
page = re.sub(r'\s+', ' ', open(os.path.join(HERE, 'rendered-page.txt'), encoding='utf-8').read())
J = F['judge']; P = J['par']; rows = P['rows']
fails = []
from decimal import Decimal, ROUND_HALF_UP
def f(v, d=1):  # as JavaScript's toFixed on the page: half away from zero on the decimal value
    q = Decimal(repr(float(v))).quantize(Decimal(1).scaleb(-d), rounding=ROUND_HALF_UP)
    return f'{q:.{d}f}'.replace('-', '−')
sg = lambda v, d=2: ('+' if v > 0 else '') + f(v, d)
def need(frag, why):
    if frag not in page: fails.append(f'missing: {why}: “{frag}”')
def true(ok, why):
    if not ok: fails.append(f'false: {why}')
def passed(k): return 'passed' if J['lines'][k] else 'failed'

falls = [r for r in rows if r['dR_I'] < 0]; rises = [r for r in rows if r['dR_I'] > 0]
true(len(falls) + len(rises) == 16 and P['n_settled'] == 16, 'all 16 settled, no zero changes')
need(f'Their steady rate fell at {len(falls)} and rose at {len(rises)}', 'in brief: falls and rises')
need(f'had the sign right at {P["sign_right"]["own"]} of 16, the rate model with outside noise only at {P["sign_right"]["outside"]}', 'in brief: signs')
need(f'({f(P["rms"]["outside"], 2)} against {f(P["rms"]["own"], 2)} Hz root mean square)', 'in brief: rms')
need(f'with sizes up to {f(abs(min(r["weights_only"] for r in rows)), 1)} Hz', 'in brief: weights-only size')
need(f'was off by {f(P["rms"]["no change"], 2)} Hz, nearly as close as carrying a number measured on a similar network ({f(P["rms"]["carried"], 2)})', 'in brief: no change vs carried')
true(P['rms']['carried'] > P['rms']['no change'] * 0.9, '"nearly as close": carried within 10 % of no change or worse')
true(P['check_hand_wrong_on_falls'] and P['check_weights_only_wrong_on_rises'], 'checks by construction')
O45 = J['osc']['0.45']; first = next(r for r in O45['rows'] if r['tau'] == O45['model_first'])
true(O45['model_first'] == O45['network_first'] == 14.0, 'both first at 14 ms')
need(f'(both at {f(O45["model_first"], 0)} ms)', 'in brief: onset')
need(f'{f(first["linear_hz"], 1)} Hz from the model against about {f(first["peak"][0], 0)} Hz in the network', 'in brief: frequency')
S5 = J['step']['5.0']; S25 = J['step']['2.5']
need(f'within about {f(S5["up"]["tau_fit"], 1)} ms', 'in brief: lag')
bal = [b for b in J['bal'] if b['tau_syn_I'] == 1]
need(f'about {f(bal[2]["ext_E"] + bal[2]["exc_onto_E"], 0)} mV of excitation met {f(bal[2]["inh_onto_E"], 0)} mV of inhibition', 'in brief: balance')
cell = {(c['unevenness'], c['noise']): c for c in J['ring']['cells']}
need(f'to within {f(cell[(0.0, 0.05)]["median_abs_drift_10s"], 2)}° (median over 20)', 'in brief: ring')

# section 1 and 2
dt1 = [c for c in J['half']['cells'] if c['dt'] == 0.1]
gaps = [x for c in dt1 for x in (1 - c['sim_E'] / c['formula_E'], 1 - c['sim_I'] / c['formula_I'])]
need(f'They sit {f(100 * min(gaps), 1)} to {f(100 * max(gaps), 1)} % below the formula', 'section 1: simulation below formula')
need(f'a rate equation with no lag misses by {f(S5["up"]["rms_no_lag"], 2)} Hz root mean square, the one with τ = τm by {f(S5["up"]["rms_tau_m"], 2)}, and the best τ on this step is {f(S5["up"]["tau_fit"], 1)} ms ({f(S5["up"]["rms_fit"], 2)} Hz)', 'section 2: step up')
need(f'that τ misses by {f(S5["down"]["rms_with_up_tau"], 2)} Hz, against {f(S5["down"]["rms_no_lag"], 2)} for no lag and {f(S5["down"]["rms_tau_m"], 2)} for τm', 'section 2: step down')
need(f'At 2.5 mV the best τ was {f(S25["up"]["tau_fit"], 1)} ms', 'section 2: 2.5 mV')
need(f'is under 10 ms), {passed("L5")}', 'L5')
pr = F['demos']['poprate_1.5']
need(f'overshoots to {f(max(pr), 0)} Hz in one bin and only then settles near {f(sum(pr[-40:]) / 40, 0)} Hz', 'section 2: synchrony trace')

# section 5
O35 = J['osc']['0.35']
sd35 = [v for r in O35['rows'] for v in r['sd']]
need(f'stayed between {f(min(sd35), 2)} and {f(max(sd35), 2)}', 'section 5: 0.35 spread')
need(f'first turned unstable at {f(O45["model_first"], 0)} ms (largest real part {sg(first["max_re"], 1)} per second)', 'section 5: model onset')
need(f'(spread {" and ".join(f(v, 2) for v in first["sd"])})', 'section 5: network spread at onset')
need(f'{passed("L4")}. The frequency is another matter.', 'L4')
need(f'the network’s spectral peak is at {" and ".join(f(v, 1) for v in first["peak"])} Hz', 'section 5: peaks')

# section 6
own_miss = [r for r in rows if np.sign(r['own']) != np.sign(r['dR_I'])]
for r in own_miss:
    need(f'({sg(r["own"], 3)} against {sg(r["dR_I"], 3)} Hz)', 'section 6: an own-noise miss')
need(f'Line L1 (right sign at every settled setting) {passed("L1")}', 'L1')
need(f'line L2 (the network-noise model closest) {passed("L2")}', 'L2')
true(J['lines']['L1'] is False and J['lines']['L2'] is False and J['lines']['L3'] is False, 'L1-L3 failed as the page says')
G_fall = min(r['gamma_E'] for r in falls); G_rise = max(r['gamma_E'] for r in rises)
G_sure = min(r['gamma_E'] for r in rows if r['gamma_E'] > G_rise)
true(all(r['dR_I'] < 0 for r in rows if r['gamma_E'] >= G_sure), 'every setting at or above the sure value fell')
need(f'Every setting with ΓE of at least {f(G_sure, 3)} fell', 'flip: sure')
need(f'it fell at ΓE {f(G_fall, 3)}', 'flip: lowest fall')
need(f'still rose at {f(G_rise, 3)}', 'flip: highest rise')
true(G_fall < 1 and G_rise < 1, 'the network flipped before the model reached 1')
mo, mu, md = P['median_rel_err_own'], P['median_rel_err_outside'], P['median_rel_err_dev_mean']
need(f'put the excitatory rate within {f(100 * mo[0])} % (median over 16) but the inhibitory rate {f(100 * mo[1])} % off', 'steady own')
need(f'the outside-noise model was {f(100 * mu[0])} % and {f(100 * mu[1])} % off', 'steady outside')
need(f'were {f(100 * md[0])} % and {f(100 * md[1])} % off', 'steady dev mean')
need(f'it was better in {P["own_better_rates_count"]}', 'L3 count')
true(all(r['own_rates'][1] > r['network_rates'][1] for r in rows), '"too high everywhere" (own model inhibitory rate)')
D = F['demos']; tI = [800 + 5 * i + 2.5 for i in range(len(D['transient_I']))]
mI = lambda lo, hi: np.mean([v for v, t in zip(D['transient_I'], tI) if lo <= t < hi])
need(f'{f(mI(1000, 1025), 2)} Hz over the first 25 ms against {f(mI(800, 1000), 2)} before, and then the network settles at {f(mI(1200, 1600), 2)} Hz', 'transient')
true(mI(1000, 1025) > mI(800, 1000) > mI(1200, 1600), 'transient: rises first, then settles lower')
need(f'off the top of every panel ({f(min(r["hand"] for r in rows), 2)} to {f(max(r["hand"] for r in rows), 2)} Hz)', 'hand rule range')
true(min(r['hand'] for r in rows) > 2, 'hand rule off the plotted top (2 Hz)')

# section 7
need('Outside drive plus recurrent excitation onto an excitatory cell: ' + ', '.join(f(b['ext_E'] + b['exc_onto_E'], 1) for b in bal) + ' mV; inhibition: ' + ', '.join(f(b['inh_onto_E'], 1) for b in bal) + ' mV', 'balance currents')
need('the excitatory rate stays at ' + ', '.join(f(b['rates'][0], 2) for b in bal) + ' Hz', 'balance E rates')
need('(' + ', '.join(f(b['rates'][1], 2) for b in bal) + f' Hz against {f(bal[0]["weights_only"][1], 0)})', 'balance I rates')
true(bal[1]['rates'][1] < 10 < bal[2]['rates'][1], 'approached and passed 10')

# section 8
line = J['ring']['line']
need(f'τeff {f(line[0]["tau_eff_formula"], 0)} ms and 0.98 gives {f(line[1]["tau_eff_formula"], 0)} ms; our program measured {f(line[0]["tau_eff_measured"], 2)} and {f(line[1]["tau_eff_measured"], 2)} ms', 'line attractor')
c005, c01, c20, c50, c21 = cell[(0.0, 0.05)], cell[(0.0, 0.1)], cell[(0.02, 0.0)], cell[(0.05, 0.0)], cell[(0.02, 0.1)]
need(f'the median drift was {f(c005["median_abs_drift_10s"], 2)}° (largest {f(max(c005["abs_drift_10s"]), 1)}°); with noise 0.1, {f(c01["median_abs_drift_10s"], 2)}°', 'ring even')
need(f'the median was {f(c20["median_abs_drift_10s"], 2)}°, but the largest slide {f(max(c20["abs_drift_10s"]), 1)}°', 'ring 2 %')
need(f'At 5 % the median was {f(c50["median_abs_drift_10s"], 1)}°', 'ring 5 %')
need(f'2 % with noise 0.1 gave {f(c21["median_abs_drift_10s"], 1)}°', 'ring 2 % noise 0.1')
need(f'(its height {f(J["ring"]["rival"]["share_02s"], 4)} of its cue-end value)', 'rival')
need(f'{passed("L6")}: the unevenness half failed', 'L6')

# run it yourself and budget
need(f'L7 (half the time step changes no sign and moves steady rates by less than 8 %; at most {f(100 * max(x for r in J["half"]["rows"] for x in r["moved"]), 2)} %) {passed("L7")}', 'L7')
true(max(x for r in J['half']['rows'] for x in r['moved']) < 0.08, 'L7 bound unrounded')
need(f'used {f(F["cpu"]["total"] / 60, 1)} processor minutes, including a rerun', 'budget')
true(F['cpu']['total'] / 60 < 17, 'under the ask mark')

# closure repairs: self-consistency, finite pushes, the delay, L3 where it bears, the net balance, 0.862
D = F['demos']; A = F['after-check']
c1, c2, c3 = D['selfcons_cross_0.1'], D['selfcons_cross_0.2'], D['selfcons_cross_0.3']
true(len(c1) == 1 and len(c2) == 3 and len(c3) == 3, 'self-consistency: one crossing, then three')
need(f'there is one crossing, at {f(c1[0], 1)} Hz', 'section 4: one crossing')
need(f'at ΔVEE 0.2 mV {", ".join(f(v, 1) for v in c2)} Hz, at 0.3 mV {", ".join(f(v, 1) for v in c3)} Hz', 'section 4: three crossings')
dl = {q['delay_ms']: q for q in A['delay']}
true(abs(dl[0.0]['hz'] - first['linear_hz']) < 0.05, 'delay check at 0 ms reproduces the linear frequency')
true(all(q['residual'] < 1e-9 for q in A['delay']), 'delay roots converged')
need(f'drops from {f(dl[0.0]["hz"], 1)} Hz to {f(dl[1.5]["hz"], 1)} Hz (and to {f(dl[3.0]["hz"], 1)} Hz with 3 ms)', 'section 5: delay')
true(dl[1.5]['hz'] > first['peak'][0] + 5, '"part of the gap, not all": with the delay still well above the network peak')
need('seen after the final runs', 'labelled as after the finals')
for q in A['push']:
    r = next(x for x in rows if x['dV_EE'] == q['dV_EE'] and x['dV_IE'] == q['dV_IE'] and x['mu_ext_E'] == q['mu_ext_E'])
    true(abs(q['finite']['1.0'] - r['own']) < 1e-3, f'after_check 1 mV push equals finals own ΔR_I at {q["dV_EE"]}/{q["dV_IE"]}/{q["mu_ext_E"]}')
    need(f'the model’s own first-order response is {sg(q["linear_dRI_per_mV"], 3)} Hz per mV' if np.sign(q['linear_dRI_per_mV']) != np.sign(r['dR_I'])
         else f'the model’s first-order response is {sg(q["linear_dRI_per_mV"], 3)} Hz per mV, the network’s sign', 'section 6: kind of miss')
    if np.sign(q['linear_dRI_per_mV']) == np.sign(r['dR_I']):
        need(', '.join(f'{sg(v, 3)} ({d} mV)' for d, v in q['finite'].items()), 'section 6: finite pushes')
        true(np.sign(q['finite']['1.0']) != np.sign(q['linear_dRI_per_mV']), 'the 1 mV push reverses the first-order sign')
need(f'with the network’s own noise the inhibitory rate was {f(100 * mo[1])} % off (median), and the outside-noise model’s excitatory rate {f(100 * mu[0])} % off; line L3 {passed("L3")}', 'opening: L3')
need(f'the inhibitory rate was {f(100 * mo[1])} % off with the network’s own noise and the excitatory rate {f(100 * mu[0])} % off with outside noise only (L3 {passed("L3")})', 'answer: L3')
need(f'in our runs the inhibitory rate {f(100 * mo[1])} % off, L3 {passed("L3")}', 'readiness: L3')
need(f'every setting with a model loop gain of at least {f(G_sure, 3)} fell', 'answer: 0.862')
need(f'every setting with ΓE at least {f(G_sure, 3)} fell', 'closing table: 0.862')
true('0.86 fell' not in page and '≥ 0.86' not in page, 'no rounded 0.86 claim left')
net = bal[2]['ext_E'] + bal[2]['exc_onto_E'] - bal[2]['inh_onto_E']
need(f'leave a net {f(net, 1)} mV', 'balance net')
true(net < 0 and 18 < abs(net) < 26, '"about as far below rest as threshold is above it"')
# full pass (29 Dec 2026): Tsodyks et al. 1997 now read (PMC full text) and cited where its condition is used
need('[source: Tsodyks et al. 1997]', 'Tsodyks 1997 cited at the claim')
need('written βJee > 1 with β the slope of the excitatory response function', 'section 6: Tsodyks condition, in the source\'s symbols')
need('inhibiting the inhibitory cells from outside can make them fire more', 'opening: the paradox as Tsodyks state it (inhibitory input raises interneuron firing)')
true('[source]' not in page and 'same abstract' not in page and 'read in fragments' not in page, 'no bare [source] tag, no unnamed or fragmentary source left')
import math
true(round(math.degrees(math.asin(0.39 / 1.36))) == 17, 'fibre cone half-angle: asin(NA 0.39 / n 1.36) rounds to 17 degrees')
need('(half-angle 17°)', 'tissue drawing: the cone half-angle')
true(abs(0.020 / (1 - 0.99) - 2.0) < 1e-9 and 0.020 / (1 - 0.9) < 0.25, 'eye drawing: tau 20 ms gives tau_eff 2 s at 0.99 and 0.2 s at 0.9')
for frag in ['the mean input, 18 mV, is below θ', 'holding it there for 2 ms', 'with τm = 20 ms', 'the eye points 20° up and stays']:
    need(frag, 'new drawings: their prose numbers')

for x in fails: print(x)
print(f'{len(fails)} failures')
sys.exit(1 if fails else 0)
