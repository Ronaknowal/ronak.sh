"""Ties the computed numbers the cable lesson prints to their sentences.

Reads the saved runs in public/learn-code/cable/ (never a scratch folder) and the rendered text of
the built page (rendered-page.txt in this folder, saved from the browser), computes each number
from the raw values, rounds once as the page does (bounds outward), and looks for the sentence
fragment in the rendered text.  Also checks the statements the page makes about the results
(orderings, "every", "within").  Exit status 1 on any failure.  Writes nothing.
Run:  python check_claims.py   (or give another rendered text as the first argument, to see it fail)
"""
import json, math, os, re, sys

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', '..', '..', '..', 'public', 'learn-code', 'cable')
load = lambda n: json.load(open(os.path.join(PUB, n), encoding='utf-8'))
F, G, J, B, BR = load('forward.json'), load('grid.json'), load('judge.json'), load('byhand.json'), load('branches.json')
_texts = [sys.argv[1]] if len(sys.argv) > 1 else [os.path.join(HERE, 'rendered-page.txt'), os.path.join(HERE, 'rendered-labels.txt')]
page = re.sub(r'\s+', ' ', ' '.join(open(t, encoding='utf-8').read() for t in _texts))   # page text and the drawings' labels
fails, n = [], 0


def m(v): return v.replace('-', '−')
def f(v, d=2): return m(f'{v:.{d}f}')
def pc(v, d=1): return m(f'{100 * v:.{d}f}')
def pc_up(v, d=2): return m(f'{math.ceil(100 * v * 10 ** d - 1e-9) / 10 ** d:.{d}f}')
def need(fragment, why):
    global n
    n += 1
    if fragment not in page:
        fails.append(f'missing: {why}: “{fragment}”')
def true(ok, why):
    global n
    n += 1
    if not ok:
        fails.append(f'false: {why}')


C = F['cells']
def far_i(c): return max(range(len(c['sites'])), key=lambda i: c['sites'][i]['path_um'])
def far(c, t): return c['by_tau'][str(t)]['sites'][far_i(c)]
def steady_far(c): return c['sites'][far_i(c)]['steady']
S27, S10, T27 = C['S27'], C['S10'], C['T27']
over = J['far_overstatement']
def over_range(name):
    v = [over[name]['0.3'], over[name]['2.4']]
    return f'{f(min(v))} to {f(max(v))}'

# ---- byhand
need(f"the length constant: {f(B['lambda_m_um']['2.0 um, S27'] / 1000)} mm", 'lambda in mm')
need(f"{f(B['R_a_MOhm_per_um'], 3)} MΩ along the core, {f(B['leak_pS_per_um'], 2)} pS of leak and {f(B['cap_fF_per_um'], 1)} fF", 'per um')
need(f"is {f(B['lambda_m_um']['2.0 um, S27'], 1)} µm for the 2 µm dendrite", 'lambda um')
need(f"a 0.7 µm branch has {f(B['lambda_m_um']['0.7 um, S27'], 0)} µm", 'lambda tip')
need(f"the share at 1200 µm is {f(B['far_end_infinite'], 3)}", 'infinite')
need(f"= {f(B['far_end_sealed'], 3)} [ours]", 'sealed')
need(f"{f(B['spread_coefficient_um2_per_ms'], 0)} µm² per ms", 'spread coefficient')
need(f"the trunk’s sum is {f(B['three_halves']['trunk'], 2)} and the two tips’ is {f(B['three_halves']['two tips'], 2)}", '3/2 sums')

# ---- E1
need(f"the steady factor is {f(steady_far(S27), 3)} and the peak keeps {f(far(S27, 0.3)['peak_ratio'], 3)} to {f(far(S27, 2.4)['peak_ratio'], 3)}", 'opening far end')
need(f"overstates the peak {over_range('S27')} times", 'opening overstatement')
need(f"overstates the far-end peak by {over_range('S27')} times on the dendrite, {over_range('S10')} on the leakier one and {over_range('T27')} at the tree’s tip end", 'section 3 overstatement')
need(f"the peaks keep {f(far(S27, 0.3)['peak_ratio'], 3)}, {f(far(S27, 0.6)['peak_ratio'], 3)}, {f(far(S27, 1.2)['peak_ratio'], 3)} and {f(far(S27, 2.4)['peak_ratio'], 3)}", 'four peaks')
need(f"peaks {f(far(S27, 0.6)['t_peak_ms'], 1)} ms after the input starts against {f(S27['by_tau']['0.6']['soma_t_peak_ms'], 2)} ms", 'timing')
need(f"{f(far(S27, 0.6)['half_width_ms'], 1)} ms wide at half height against {f(S27['by_tau']['0.6']['soma_half_width_ms'], 1)}", 'width')
need(f"{f(far(S27, 0.6)['speed_ratio'], 3)} at the far end against a true {f(far(S27, 0.6)['peak_ratio'], 3)}", 'input-speed rule')
RE = J['rule_errors']
for rule in ('point-neuron rule', 'steady-state rule', 'input-speed rule', 'one-number rule', 'fitted rule'):
    for cell, t in (('S27', 0.3), ('S27', 0.6), ('S10', 0.6), ('T27', 0.6)):
        v = RE[rule][f'{cell}|{t}']['max']
        need(f"{f(v, 3)} (factor {f(math.exp(v), 2)})", f'table {rule} {cell} {t}')
true(all(any(RE[r][f'{c}|{t}']['max'] >= math.log(1.25) for c in ('S27', 'S10', 'T27') for t in (0.3, 0.6))
         for r in ('point-neuron rule', 'steady-state rule', 'input-speed rule', 'one-number rule')), 'no one-line rule within 1.25 at every place')
TABLE = ('S27|0.3', 'S27|0.6', 'S10|0.6', 'T27|0.6')
true(all(RE['input-speed rule'][k]['max'] > max(RE[r][k]['max'] for r in RE if r != 'input-speed rule') for k in TABLE), 'input-speed rule worst in every table column')
need(f"The input-speed rule is worst in every column of the table, up to a factor of {f(math.exp(RE['input-speed rule']['S27|0.3']['max']), 2)} on the dendrite at 0.3 ms", 'input-speed worst sentence')
true(all(RE['point-neuron rule'][k]['max'] > RE['input-speed rule'][k]['max'] for k in ('S10|1.2', 'S10|2.4'))
     and all(RE['input-speed rule'][k]['max'] > RE['point-neuron rule'][k]['max'] for k in RE['point-neuron rule'] if k not in ('S10|1.2', 'S10|2.4')),
     'point rule worse than the input-speed rule only at S10 1.2 and 2.4 ms')
IGNORE = ('point-neuron rule', 'steady-state rule', 'one-number rule')
true(all(RE['point-neuron rule'][k]['max'] >= max(RE[r][k]['max'] for r in IGNORE) for k in RE['point-neuron rule']), 'point rule worst among speed-ignoring rules, every cell and speed')
worst_pt = max(RE['point-neuron rule'].values(), key=lambda v: v['max'])['max']
need(f"Among the rules that ignore the input’s speed, the point-neuron rule is worst, up to a factor of {f(math.exp(RE['point-neuron rule']['S10|0.3']['max']), 2)} on the leakier dendrite at 0.3 ms", 'point rule worst among speed-ignoring')
true(abs(RE['point-neuron rule']['S10|0.3']['max'] - worst_pt) < 1e-12, 'point rule worst is S10 0.3')
need("for fast inputs the input-speed rule is worst, and among the rules that ignore the input’s speed, the point-neuron rule", 'answer worst sentence')
true(all(RE['input-speed rule'][f'{c}|0.3']['max'] == max(RE[r][f'{c}|0.3']['max'] for r in RE) for c in ('S27', 'S10', 'T27')), 'input-speed worst at 0.3 ms on every cell')
true(all(RE['one-number rule'][k]['max'] < RE['steady-state rule'][k]['max'] for k in RE['steady-state rule']), 'one-number better than steady on peaks (every cell and speed)')
need(f"({f(J['fit_a']['0.6'], 2)} at 0.6 ms), is within a factor of {f(math.exp(RE['fitted rule']['T27|0.6']['max']), 2)} on the tree", 'fitted tree')
need(f"off by a factor of {f(math.exp(RE['fitted rule']['S10|0.6']['max']), 2)} on the leakier dendrite", 'fitted S10')
L = F['local']['tip end']; L0 = F['local']['soma']
need(f"the peak there was {f(L['local_peak_per_pC'] / L['soma_peak_per_pC'], 1)} times the soma’s", 'local ratio')
need(f"raised the tip itself to {f(L['local_peak_per_pC'], 0)} mV per pC, against {f(L['soma_peak_per_pC'], 2)} mV per pC", 'tip per pC')
need(f"a 1 nS input (time constant 0.5 ms) delivered {pc(1 - L['conductance']['1.0']['share_of_rest_drive'])} % less charge", 'drive 1 nS')
need(f"a 20 nS input {pc(1 - L['conductance']['20.0']['share_of_rest_drive'])} % less; at the soma the same inputs lost {pc(1 - L0['conductance']['1.0']['share_of_rest_drive'])} % and {pc(1 - L0['conductance']['20.0']['share_of_rest_drive'])} %", 'drive others')
# L1 printed values
def sci(v):
    mant, e = f'{v:.2e}'.split('e')
    sup = str.maketrans('-0123456789', '⁻⁰¹²³⁴⁵⁶⁷⁸⁹')
    return f'{mant} × 10{str(int(e)).translate(sup)}'
need(f"the largest difference was {sci(J['L1_values']['worst'])}", 'L1 worst')
need(f"the difference was {sci(J['L1_values']['worst_divided_by_sampled_charge'])}", 'L1 corrected')
true(not J['L1']['passed'] and not J['L5']['passed'], 'L1 and L5 failed as the page says')
true(all(J[k]['passed'] for k in ('L2', 'L3', 'L4', 'L6', 'L7', 'L8', 'L9', 'L10')), 'the other eight lines passed')

# ---- branches
o, b = BR['ours (0.7 um tips)'], BR['obeys the rule (1.26 um tips)']
need(f"somatic peak at {f(o['uniform'] / o['tree_one_tip'], 3)} of the tree’s", 'uniform ours')
need(f"the same collapse gives {f(b['uniform'] / b['tree_one_tip'], 3)}", 'uniform obeys')
need(f"That merge is always allowed for equal tips and gave {f(o['cylinder'] / o['tree_one_tip'], 4)} of the tree’s somatic peak", 'merged tips')

# ---- E2
cases = G['cases']
dl = max(abs(c['arms']['d_lambda']['soma_err']) for c in cases)
cen = max(abs(c['arms']['d_lambda, place made a centre']['soma_err']) for c in cases)
trip = max(max(abs(c['arms']['tripling check']['soma_err']), abs(c['arms']['tripling check']['local_err'])) for c in cases)
one = [c['arms']['one per section']['soma_err'] for c in cases if c['x_um'] == 1000]
need(f"The d_lambda rule was within {pc_up(dl)} % on the somatic peak everywhere", 'd_lambda bound')
true(dl <= float(pc_up(dl)) / 100, 'd_lambda bound holds unrounded')
need(f"its largest somatic error was {pc(cen, 2)} %", 'centred')
need(f"The tripling check kept every error under {pc_up(trip)} %", 'tripling bound')
true(trip < float(pc_up(trip)) / 100, 'tripling bound holds unrounded')
runs = [c['tripling_runs'] for c in cases]
need(f"at a cost of {min(runs)} to {max(runs)} runs", 'tripling runs')
need(f"{pc(min(one), 1)} % to {pc(max(one), 1)} % high", 'one per section')
c1000 = next(c for c in cases if c['cell'] == 'S27' and c['x_um'] == 1000 and c['tau_ms'] == 0.6)
need(f"at 1000 µm, {pc(c1000['arms']['d_lambda']['local_err'], 2)} % snapped against {pc(c1000['arms']['d_lambda, place made a centre']['local_err'], 2)} % centred", 'snapped vs centred')
ts = {(r['dt_ms'], r['method']): r for r in G['time_step']['runs']}
need(f"Crank–Nicolson at 0.025 ms was off by {pc(ts[(0.025, 'Crank-Nicolson')]['soma_err'], 3)} % on the somatic peak and {pc(ts[(0.025, 'Crank-Nicolson')]['local_err'], 3)} % on the local one; backward Euler at 0.1 ms by {pc(ts[(0.1, 'backward Euler')]['soma_err'], 2)} %", 'time step')
need(f"below {f(G['explicit_limit_ms'] * 1000, 2)} µs", 'explicit limit')

# ---- E3
S = J['inverse_summary']
def md(cell, s, arm, p='all'): return S[cell][s][arm][p]['median_over_worlds']
need(f"was typically off by {f(md('S27', '0.0', 'peak read at the soma'), 3)} in natural log (a factor of {f(math.exp(md('S27', '0.0', 'peak read at the soma')), 2)}); reading the area, by {f(md('S27', '0.0', 'area read at the soma'), 3)}", 'opening E3')
need(f"by {f(md('S27', '0.0', 'shape lookup, wrong cell'), 3)} once one scale was fitted, and {f(md('S27', '0.0', 'shape lookup, wrong cell, no scale'), 3)} without it", 'opening wrong cell')
need(f"the plain peak was the best of these ({f(md('S27', '0.02', 'peak read at the soma', 'below 4'), 3)} against {f(md('S27', '0.02', 'area read at the soma', 'below 4'), 3)} for the area)", 'opening noise')
b4 = {a: md('S27', '0.02', a, 'below 4') for a in ('peak read at the soma', 'area read at the soma', 'shape lookup, right cell', 'shape lookup, wrong cell', 'fitted readout', 'area shrunk to the average')}
true(min(b4, key=b4.get) == 'peak read at the soma', 'peak best below 4x noise (among the ways of reading, the limit excluded)')
mid = {a: md('S27', '0.02', a, '4 to 20') for a in ('shape lookup, right cell', 'shape lookup, wrong cell', 'area read at the soma')}
true(mid['shape lookup, right cell'] < mid['area read at the soma'] and mid['shape lookup, wrong cell'] < mid['area read at the soma'], 'lookups lead the area at 4-20x')
hi = {a: md('S27', '0.02', a, 'above 20') for a in ('shape lookup, right cell', 'shape lookup, wrong cell', 'area read at the soma')}
true(max(hi['shape lookup, right cell'], hi['shape lookup, wrong cell']) < hi['area read at the soma'], 'lookups lead further above 20x')
true(hi['area read at the soma'] - max(hi['shape lookup, right cell'], hi['shape lookup, wrong cell']) > mid['area read at the soma'] - max(mid['shape lookup, right cell'], mid['shape lookup, wrong cell']), '"led further"')
P = J['pairs']
def ci(p): return f"{'+' if p[0] >= 0 else '−'}{f(abs(p[0]), 3)} [{f(p[1], 3)}, {f(p[2], 3)}]"
for k in ('S27|0.0|area read at the soma - peak read at the soma', 'S27|0.0|shape lookup, right cell - area read at the soma',
          'S27|0.0|shape lookup, wrong cell - area read at the soma', 'S27|0.05|area read at the soma - peak read at the soma',
          'S27|0.05|shape lookup, right cell - area read at the soma', 'S27|0.05|shape lookup, wrong cell - area read at the soma'):
    need(ci(P[k]), f'interval {k}')
    if k.startswith('S27|0.0|'):
        true(P[k][2] < 0, f'"beats" needs the interval below 0: {k}')
for arm in ('peak read at the soma', 'area read at the soma', 'shape lookup, right cell', 'shape lookup, wrong cell'):
    need(f"{f(md('T27', '0.0', arm), 3)}", f'tree {arm}')
need(f"under 4 times the noise ({S['S27']['0.02']['peak read at the soma']['below 4']['cases']} of 4,000 test inputs)", 'bin count')
need(f"The fitted readout matches the right-cell lookup ({f(md('S27', '0.0', 'fitted readout'), 3)})", 'fitted readout')
true(abs(md('S27', '0.0', 'fitted readout') - md('S27', '0.0', 'shape lookup, right cell')) < 0.005, '"matches" within 0.005')
E2 = J['exam2']
need(f"A 5 nS input delivered a median of {pc(E2['delivered_share_by_size']['5.0']['median'], 0)} % of the charge it would have delivered at rest’s driving force, and as little as {pc(E2['delivered_share_by_size']['5.0']['min'], 0)} %", 'exam 2 delivered')
fo = E2['fit_on']
need(f"the area’s error at 5 nS was {f(fo['current past']['area read at the soma']['5.0']['median'], 3)}, against {f(fo['current past']['area read at the soma']['0.2']['median'], 3)} at 0.2 nS; even told the true place, it was {f(fo['current past']['told the place (a limit)']['5.0']['median'], 3)}", 'exam 2 current fit')
need(f"the area’s error at 5 nS fell to {f(fo['conductance past']['area read at the soma']['5.0']['median'], 3)}", 'exam 2 conductance fit')


# ---- retuning after the page was checked (old values from the first tuning, saved before the rerun)
FT = load('inverse-first-tuning.json')
need(f"the wrong-cell lookup moved from {f(FT['S27|0.0|shape lookup, wrong cell|all'], 3)} to {f(md('S27', '0.0', 'shape lookup, wrong cell'), 3)} without noise and from {f(FT['S27|0.02|shape lookup, wrong cell|below 4'], 3)} to {f(md('S27', '0.02', 'shape lookup, wrong cell', 'below 4'), 3)} under 4× noise", 'retune wrong cell')
need(f"the fitted readout at 0.02 mV moved from {f(FT['S27|0.02|fitted readout|all'], 3)} to {f(md('S27', '0.02', 'fitted readout'), 3)} over all inputs and from {f(FT['S27|0.02|fitted readout|above 20'], 3)} to {f(md('S27', '0.02', 'fitted readout', 'above 20'), 3)} over 20×", 'retune fitted')
for c, sg, a, b in (('S27', '0.02', 'shape lookup, wrong cell', 'area read at the soma'),):
    est, lo, hi = J['pairs'][f'{c}|{sg}|{a} - {b}']
    need(f"the wrong-cell lookup led the area by {f(est, 3)} [{f(lo, 3)}, {f(hi, 3)}]", 'wrong - area at 0.02')
    true(hi < 0, 'wrong-cell lookup leads the area at 0.02 mV (interval below 0)')
CV = load('convergence.json')
need('by ' + ', '.join(f(r, 1) for r in CV['tripling_ratios']) + ' times for the successive triplings', 'tripling ratios')
true(all(7 < r < 11 for r in CV['tripling_ratios'][2:]), '"about nine times once the slices are fine"')
tw = max(abs(c['arms']['tripling check']['soma_err']) for c in G['cases'])
need(f"tripling check, worst somatic: {f(100 * tw, 2)} %", 'tripling figure worst')
need(f"branch {f(BR['ours (0.7 um tips)']['d_eq_um'], 2)} µm × {f(BR['ours (0.7 um tips)']['L_eq_um'], 0)} µm", 'equivalent branch label')
need(f"one 2 µm cylinder of the same electrotonic length, {f(BR['ours (0.7 um tips)']['uniform_L_um'], 0)} µm", 'uniform length')
need("NumPy 2.4.4 and SciPy 1.16.2", 'versions')
need("0.3 mS/cm², is ten times larger than ours", 'leak sentence')
true(not re.search(r'−0\.0+(?!\d)', page), 'no negative zero')

# ---- library and budget
lib = open(os.path.join(PUB, 'library_route.stdout.txt'), encoding='utf-8').read()
pl, po = (float(x) for x in re.findall(r'(\d+\.\d+) mV at', lib))
need(f"somatic peak is {pl:.5f} mV against our fixed-step program’s {po:.5f} mV, a difference of {100 * abs(pl / po - 1):.3f} %", 'library')
cpu = F['cpu_s'] + G['cpu_s'] + sum(load(f'inverse-{k}.json')['cpu_s'] for k in ('S27', 'T27', 'exam2'))
need(f"used {cpu / 60:.1f} processor minutes", 'budget')

# ---- sources read on 29 December 2026 (full pass): Stuart and Spruston 1998, read in full
need("“relatively low (~70 to 100 Ωcm)”", 'Stuart and Spruston: the quoted resistivity')
need("in slices of rat cortex at 35 to 37 °C", 'Stuart and Spruston: conditions')
need("needed a resistivity of 151, 147 and 175 Ω cm in the three cells", 'Stuart and Spruston: uniform fits to steady attenuation')
need("it gave 71 to 92 Ω cm and too little steady attenuation", 'Stuart and Spruston: uniform fits to short pulses')
true(min(151, 147, 175) > 100 >= 92, 'the uniform fits to steady attenuation lie above the quoted range, those to pulses inside it')
need("The tripling check of section 6 is ours, fixed before the runs", 'the unread forum answer is named and nothing rests on it')

print(f'{n} checks, {len(fails)} failures')
for x in fails:
    print(x)
sys.exit(1 if fails else 0)
