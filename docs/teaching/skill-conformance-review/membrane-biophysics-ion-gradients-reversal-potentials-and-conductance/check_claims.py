"""Ties every computed number the membrane lesson prints to its sentence.

Reads the saved runs in public/learn-code/membrane/ (never the scratchpad) and the rendered
text of the built page (rendered-page.txt in this folder, saved from the browser), computes
each sentence's numbers from the raw values, rounds once as the page does (bounds outward),
and looks for the sentence fragment in the rendered text.  Also checks the statements the
page makes about the results (orderings, "every case").  Exit status 1 on any failure.
Writes nothing.  Run:  python check_claims.py
"""
import json, math, os, re, subprocess, sys

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
PUB = os.path.join(ROOT, 'public', 'learn-code', 'membrane')
load = lambda n: json.load(open(os.path.join(PUB, n), encoding='utf-8'))
B = load('byhand.json')
T = {t: load(f'finals-tau{t}.json')['tau'][f'{t}.0'] for t in ('10', '20', '40')}
X = load('finals-extra.json')
G = load('finals-tau10.json')['grid']
page = open(os.path.join(HERE, 'rendered-page.txt'), encoding='utf-8').read()
page = re.sub(r'\s+', ' ', page)

fails = []
def m(v): return v.replace('-', '−')
def f(v, d=1): return m(f'{v:.{d}f}')
def down(v, d=2): return m(f'{math.floor(v * 10 ** d + 1e-9) / 10 ** d:.{d}f}')
def up(v, d=2): return m(f'{math.ceil(v * 10 ** d - 1e-9) / 10 ** d:.{d}f}')
def need(fragment, why):
    if fragment not in page:
        fails.append(f'missing: {why}: “{fragment}”')
def true(ok, why):
    if not ok:
        fails.append(f'false: {why}')

# ---- byhand numbers
N37, N20 = B['nernst_mammal']['37.0'], B['nernst_mammal']['20.0']
need(f"{f(B['kt_e']['37.0'], 2)} mV at 37 °C and {f(B['kt_e']['20.0'], 2)} mV at 20 °C", 'kT/e')
need(f"= {f(N37['K'])} mV at 37 °C, and", 'E_K at 37')
need(f"= +{f(N37['Na'])} mV [ours]", 'E_Na at 37')
need(f"At 20 °C we get {f(N20['K'])} and +{f(N20['Na'])} mV", 'E at 20')
need(f"{f(B['per_decade']['37.0'], 2)} mV per factor of ten at 37 °C, {f(B['per_decade']['20.0'], 2)} at 20 °C and {f(B['per_decade']['6.3'], 2)} at 6.3 °C", 'per decade')
need(f"is {f(N37['Cl'])} mV at 37 °C and {f(N20['Cl'])} mV at 20 °C", 'E_Cl')
S = B['sphere']; Q = S['charge']['65.0']
need(f"Its capacitance is {f(S['capacitance_pF'], 2)} pF", 'sphere C')
need(f"{f(Q['pC'], 3)} pC: {f(Q['ions'] / 1e6, 2)} million ions", 'charge')
need(f"{f(S['volume_pL'], 2)} pL of cytoplasm with about {f(S['K_ions_inside'] / 1e9, 0)} billion", 'volume, ions')
need(f"{f(Q['share_of_K'] * 1e5, 1)} in every 100 000", 'share')
need(f"a change of {f(Q['change_uM'], 2)} µM", 'µM')
SQ, SQ6, MAM = B['squid']['20.0'], B['squid']['6.3'], B['mammal_37']
need(f"{f(SQ['ghk']['1:0.03:0.1'])} mV at 20 °C", 'squid GHK')
need(f"At 6.3 °C the same numbers give {f(SQ6['ghk']['1:0.03:0.1'])}", 'squid 6.3')
need(f"give {f(SQ['ghk']['1:0.04:0.45'])} mV, and their ratios", 'H&K rest')
need(f"give +{f(SQ['ghk']['1:20:0.45'])} mV", 'H&K peak')
need(f"GHK gives {f(MAM['1:0.05:0']['ghk'])} mV [ours]", 'mammal GHK')
need(f"it gives {f(SQ['shortcut']['1:0.04:0.45'])} mV where GHK gives {f(SQ['ghk']['1:0.04:0.45'])}", 'shortcut squid')
need(f"{f(MAM['1:0.05:0']['shortcut'])} against {f(MAM['1:0.05:0']['ghk'])} mV", 'shortcut mammal')
true(14 <= SQ['ghk']['1:0.04:0.45'] - SQ['shortcut']['1:0.04:0.45'] <= 16.5 and 14 <= MAM['1:0.05:0']['ghk'] - MAM['1:0.05:0']['shortcut'] <= 16.5, '"about 15 mV too negative"')
CH = B['chord_relative']
need(f"potassium is {f(CH['K']['-100.0'], 2)} of its −65 mV value at −100 mV and {f(CH['K']['-40.0'], 2)} at −40 mV", 'chord K')
need(f"{f(CH['Na']['-100.0'], 2)} and {f(CH['Na']['-40.0'], 2)} [ours", 'chord Na')
L = B['leak']
need(f"= {f(L['gNa_over_gK'], 3)}, the total conductance is {f(L['g_tot_nS'], 3)} nS", 'leak g')
need(f"{f(L['I_K_pA'])} pA of potassium flows out while {f(-L['I_Na_pA'])} pA of sodium flows in", 'leak currents')
need(f"in {f(L['ms_to_move_membrane_charge'])} ms", 'leak time')
need(f"input resistance of {f(L['R_in_MOhm'], 0)} MΩ", 'R_in')
need(f"driving force is −65 − ({f(N37['K'])}) = +{f(-65 - N37['K'])} mV", 'driving force K')
need(f"it is +{f(-65 - N37['Cl'])} mV", 'driving force Cl')
CD = B['cl_development']
need(f"at 37 °C, at {f(CD['37'])} mV with 37 mM inside and {f(CD['12'])} mV with 12 mM [ours]: a move of {f(CD['12'] - CD['37'])} mV", 'chloride over development')

# ---- the simulation
b0 = [b for t in T.values() for b in t['boundary']['0.0']['linear']]
bm = [b for t in T.values() for b in t['boundary']['-37.5']['linear']]
lo0, hi0 = min(-50 - b for b in b0), max(-50 - b for b in b0)
lom, him = min(b + 65 for b in bm), max(b + 65 for b in bm)
need(f"that line sat {down(lo0)} to {up(hi0)} mV below a mark at −50 mV", 'opening: line below the mark')
need(f"more than {down(lom)} to {up(him)} mV above rest", 'opening: line above rest')
need(f"the line sits {down(lo0)} to {up(hi0)} mV below the mark", 'section 7')
need(f"At −37.5 ms it lies {down(lom)} to {up(him)} mV above rest", 'section 7 early')
true(all(abs(b + 65) < abs(b + 50) for b in bm), 'nearer rest than the mark in every case')
true(1.5 <= lo0 and hi0 <= 2.5, '"about 2 mV under the firing mark"')
for t in T.values():  # weaker opening and slower membrane bring it closer to rest
    true(all(a < b for a, b in zip(t['boundary']['-37.5']['linear'], t['boundary']['-37.5']['linear'][1:])), 'weaker opening closer to rest')
for k in range(4):
    true(T['10']['boundary']['-37.5']['linear'][k] > T['20']['boundary']['-37.5']['linear'][k] > T['40']['boundary']['-37.5']['linear'][k], 'slower membrane closer to rest')
bo = T['10']['boundary_by_onset']['linear']
need(f"it is {f(bo[8], 2)} mV at +2.5 ms, {f(bo[6], 2)} at −7.5 ms, {f(bo[3], 2)} at −22.5 ms and {f(bo[0], 2)} at −37.5 ms", 'line by onset')
sh = X['shunt']
need(f"is divided by less, {f(sh['brief_ratio'], 2)} in our case", 'brief shunt (opening)')
need(f"divided by less, {f(sh['brief_ratio'], 2)} for the input of section 7", 'brief shunt (section 6)')
true(abs(sh['steady_current_ratio'] - 2) < 1e-12, 'a steady current is halved exactly')
def rng(name):
    v = [T[t]['scores'][name] for t in T]
    return f"{min(v):.3f} to {max(v):.3f}"
for name in ('label rule', 'rest test', 'mark rule'):
    need(f"{rng(name)} of cases" if name == 'label rule' else rng(name), f'share of {name}')
need(f"the label rule {rng('label rule')}, the rest test {rng('rest test')}, the mark rule {rng('mark rule')}", 'answer shares')
for name in ('smoothed pull (told the input)', 'smoothed pull (from a recording)'):
    need(rng(name), f'share of {name}')
for t in T:
    for name, v in T[t]['scores'].items():
        need(f'{v:.3f}', f'table cell {name} at {t} ms')
s10, s20, s40 = (T[t]['scores'] for t in ('10', '20', '40'))
true(s10['mark rule'] > s10['rest test'] and s20['mark rule'] == s20['rest test'] and s40['mark rule'] < s40['rest test'], 'beats at 10, ties at 20, loses at 40')
true(s10['two-case rule'] < s10['mark rule'], 'two-case rule below the mark rule at 10 ms')
need(f"({s10['mark rule']:.3f} against {s10['rest test']:.3f})", 'mark vs rest at 10')
need(f"({s40['mark rule']:.3f} against {s40['rest test']:.3f})", 'mark vs rest at 40')
need(f"at 10 ms ({s10['two-case rule']:.3f})", 'two-case at 10')
GRID = f"on our grid of reversal potentials from {f(G['E_mV'][0], 2)} to {f(G['E_mV'][-1], 2)} mV and onsets from {f(G['onset_ms'][0], 1)} to +{G['onset_ms'][-1]:.1f} ms"
true(page.count(GRID) >= 4, 'the grid stated beside the shares (opening, table, closing table, answer, readiness)')
shifts = []
for t in T.values():
    shifts += [abs(g - l) for g, l in zip(t['boundary_by_onset']['ghk'], t['boundary_by_onset']['linear'])]
    for on in ('0.0', '-37.5'):
        shifts += [abs(g - l) for g, l in zip(t['boundary'][on]['ghk'], t['boundary'][on]['linear'])]
need(f"by at most {up(max(shifts), 2)} mV", 'GHK control')
e10 = T['10']['effect']
need(f"In {sum(e < -5 for e in e10)} of the {len(e10)} cases at 10 ms the opening alone", 'opening alone')
true(all(math.exp(e) < 0.01 for e in e10 if e < -5), 'below 1 % of its usual size')
need(f"{T['10']['n_cases'] - T['10']['n_big']} of {T['10']['n_cases']} at 10 ms", 'set aside')
# budget: recorded processor seconds from the four printed logs
rec = 0.0
for part in ('tau10', 'tau20', 'tau40', 'extra'):
    rec += float(re.findall(r'^cpu (\d+) s$', open(os.path.join(PUB, f'finals-{part}.stdout.txt'), encoding='utf-8').read(), re.M)[-1])
need(f"used {rec / 60:.1f} processor minutes, as printed by the program", 'budget measured')
need(f"about {round(rec / 60 + 3)} in all", 'budget total')
need(f"was {X['half_step']['max_abs_effect_change']:.1e})".replace('e-0', 'e-'), 'half-step change')
true(all(ln.split(' ')[1].startswith('passed') for ln in open(os.path.join(PUB, 'judge.stdout.txt'), encoding='utf-8').read().splitlines() if ln.strip()), '"All six lines passed"')

# ---- the moment rule and the tie (closure round 1, B1 and B2)
need(f"It was right in {rng('moment rule')} of cases", 'moment rule in the opening')
need(f"{s10['moment rule']:.3f}, {s20['moment rule']:.3f} and {s40['moment rule']:.3f} at 10, 20 and 40 ms", 'moment rule in section 7')
true(all(T[t]['scores']['moment rule'] > max(T[t]['scores'][k] for k in ('label rule', 'rest test', 'mark rule', 'two-case rule')) for t in T), 'moment rule ahead of the simple rules at every tau')
need(f"Best of the simple rules is the moment rule", 'moment rule in the answer')
need(f"is the best simple rule: {rng('moment rule')}", 'moment rule in Readiness')
need(f"({rng('moment rule')} on our grid)", 'one line tied to its score')
need(f"they tie at 20 ms ({s20['mark rule']:.3f}), and the rest test is ahead at 40 ms ({s40['rest test']:.3f} against {s40['mark rule']:.3f})", 'tie in the answer')
need(f"the two tie at 20 ms ({s20['mark rule']:.3f}) and the rest test is ahead at 40 ms ({s40['rest test']:.3f} against {s40['mark rule']:.3f})", 'tie in Readiness')
need(f"ties the mark rule at 20 ms ({s20['rest test']:.3f}) and is ahead at 40 ms ({s40['rest test']:.3f} against {s40['mark rule']:.3f})", 'tie in the closing table')
mr = [T[t]['scores']['moment rule'] for t in T]
need(f"right in {min(mr):.3f} to {max(mr):.3f} of cases; it looks at one instant only", 'moment rule in the closing table')
need(f"right in only {rng('label rule')} of cases", 'label rule in the closing table')
need(f"right in {s10['rest test']:.3f} at 10 ms", 'rest test in the closing table')
need(f"right in {s20['mark rule']:.3f} at 20 ms (a tie) and {s40['mark rule']:.3f} at 40 ms", 'mark rule in the closing table')
true('recorded' not in page.split('What the plan said and what was run')[1].split('Practice')[0], 'no "recorded" in the budget paragraph')

# ---- full pass (29 Dec 2026): sources read and named at the claim
need("has 150 mM outside and 13 mM inside, which it gives as −65 mV, right at rest [source: Henley 2021, Table 3.1]", 'Henley chloride beside our choice')
need("we chose 120 mM outside and 7 mM inside [choice]", 'chloride choice kept')
need("its permeability is 0.18 to 0.44 of chloride’s and its reversal potential lies near −10 mV", 'Kilb bicarbonate')
need("NKCC1 carries one sodium, one potassium and two chloride ions into the cell", 'NKCC1 stoichiometry')
need("KCC2 carries one potassium and one chloride ion out", 'KCC2 stoichiometry')
need("“found by trial and error”", 'Hodgkin & Katz on their ratios')
true("We could not open a document with mammalian chloride" not in page, 'the withdrawn "could not open" note is gone')
true(page.count('[source]') == 1, 'no bare [source] tag outside the legend')
# ---- the generated results file matches the saved outputs
r = subprocess.run([sys.executable, os.path.join(HERE, 'make_results.py'), '--check'], capture_output=True, text=True)
true(r.returncode == 0, 'membrane-results.js equals what make_results.py builds from the saved outputs')

# ---- practice answers do not stand in the body (the rendered text before the practice section)
body = page.split('Each answer was worked out by a program before it was printed.')[0]
for answer in ['−70.5', '−56.1', '132.3', '30.77', '133.3', '13.33', '−59.42', '−48.30', '0.933', '1.110', '100 pF']:
    true(answer not in body, f'practice answer {answer} not in the body')

print(f'{len(fails)} failures')
for x in fails:
    print(' ', x)
sys.exit(1 if fails else 0)
