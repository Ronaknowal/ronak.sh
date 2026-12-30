"""Tie the printed numbers of the predictive-coding lesson to the saved final runs.

Reads public/learn-code/predcode/results.json and the rendered page text saved by check_page.mjs (evidence/page-text.txt),
recomputes every key number, and checks that the sentence that prints it is on the page. Also recomputes the planned
lines and checks that the page calls each one passed or failed as the numbers say. Writes nothing in the repository.
Run from the repository root: python -B docs/teaching/skill-conformance-review/predictive-coding-free-energy-principle/check_claims.py"""
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
R = json.load(open(os.path.join(ROOT, 'public', 'learn-code', 'predcode', 'results.json'), encoding='utf-8'))
TEXT = open(os.path.join(HERE, 'evidence', 'page-text.txt'), encoding='utf-8').read().replace('\u2212', '-')
fails, n = [], 0


def f(v, d):
    s = f"{(0 if abs(v) < 0.5 * 10 ** -d else v):.{d}f}"
    return s


def med(a):
    s = sorted(a); k = len(s)
    return s[k // 2] if k % 2 else (s[k // 2 - 1] + s[k // 2]) / 2


def on_page(label, *pieces):
    global n
    n += 1
    missing = [p for p in pieces if p.replace('\u2212', '-') not in TEXT]
    if missing:
        fails.append(f"{label}: not on the page: {missing}")


def line(label, ok, word_ok='passed', word_bad='failed', context=None):
    """The page must print the right verdict near the context string."""
    global n
    n += 1
    i = TEXT.find(context) if context else -1
    window = TEXT[i:i + 700] if i >= 0 else TEXT
    want = word_ok if ok else word_bad
    if want not in window:
        fails.append(f"{label}: expected '{want}' near '{context}'")


def tci(v):
    k = len(v); m = sum(v) / k; sd = math.sqrt(sum((x - m) ** 2 for x in v) / (k - 1)); h = 2.093024 * sd / math.sqrt(k)
    return m, m - h, m + h


# residual coding
RC = {(c['corr'], c['sn'], c['B']): c for c in R['residual']['conditions']}
c0 = RC[(0.95, 0.0, 3)]
r1 = sum(t <= 0.5 * r for t, r in zip(c0['tuned'], c0['raw']))
on_page('R1 numbers', f(med(c0['tuned']), 3) + ' against ' + f(med(c0['raw']), 3), f'at most half in {r1} of 20')
line('R1 verdict', r1 == 20, context=f'at most half in {r1} of 20')
c2 = RC[(0.95, 2.0, 3)]
r3 = sum(a > b for a, b in zip(c2['clean_air'], c2['raw']))
r3m = sum(a > b for a, b in zip(c2['clean_air'], c2['mean']))
on_page('R3 numbers', f'it was worse in {r3} of 20', f'worse in {r3m} of 20 seeds')
line('R3 verdict', r3 >= 18, context=f'it was worse in {r3} of 20')
w95 = ', '.join(f(RC[(0.95, s, 3)]['w_tuned'], 2) for s in [0.0, 0.5, 1.0, 2.0])
on_page('R2 weights', w95)
mono = all(RC[(c, a, 3)]['w_tuned'] >= RC[(c, b, 3)]['w_tuned'] for c in [0.5, 0.95] for a, b in [(0.0, 0.5), (0.5, 1.0), (1.0, 2.0)])
line('R2 verdict', mono, context='Srinivasan’s direction; at correlation .95')

# one cause
OC = R['onecause']
for v in OC['levels']:
    runs = [r for r in OC['runs'] if r['var_y'] == v]
    on_page(f'RMSE at {v}', f(med([r['rmse']['mode'] for r in runs]), 3), f(med([r['rmse']['mean'] for r in runs]), 3), f(med([r['rmse']['straightened'] for r in runs]), 3))
    match = sum(r['mode_match'] for r in runs)
    on_page(f'M1 at {v}', f"{match:,} of {OC['n'] * len(runs):,}")
    on_page(f'fixed step at {v}', f"{sum(r['fixed_runaway'] for r in runs)} of {OC['n'] * len(runs):,} crossings at {v:g}")
    on_page(f'bound at {v}', f"{sum(r['bound_hit'] for r in runs):,} at {v:g}")
line('M1 verdict', all(sum(r['mode_match'] for r in OC['runs'] if r['var_y'] == v) >= 0.995 * OC['n'] * 20 for v in OC['levels']), context='Line M1 asked')
ex = [e for e in OC['example'] if e['var_y'] == 0.2][0]
on_page('example mode and mean', f"mode, is at {f(ex['mode'], 3)}", f"at {f(ex['mean'], 3)} (hundreds of metres)")

# chain
CH = R['chain']
on_page('H2', f"never rose along the settle in {sum(c['F_never_rises'] for c in CH['chains'])} of 20", f"diverged in {sum(c['over_bound_diverged'] for c in CH['chains'])} of 20")
line('H1/H2 verdict', max(c['max_err'] for c in CH['chains']) < 1e-6 and all(c['F_never_rises'] for c in CH['chains']), context='Lines H1 and H2')

# free energy
FE = R['freeenergy']
on_page('free energy', f"The surprise is {f(FE['surprise'], 3)} nats", f(FE['best_gauss']['F'], 3), f(FE['laplace']['F'], 3))

# learning
SP = {r['s2']: r for r in R['learning']['spread']}
for s2, r in SP.items():
    on_page(f'spread table {s2}', f(med([x[1] for x in r['20000']['point']]), 3), f(med([x[1] for x in r['20000']['laplace']]), 3), f(med(r['counted']), 3))
L1 = sum(v < 0.05 for s in [0.5, 1.0, 2.0] for row in SP[s]['20000']['point'] for v in row)
on_page('L1 count', f'{L1} of 180')
line('L1 verdict', L1 == 180, context=f'{L1} of 180')
for s in [4.0, 8.0]:
    on_page(f'roots {s}', ' and '.join(f(v, 4) for v in SP[s]['roots']['closed']))
    ok = all(abs(a - b) < 1e-3 for a, b in zip(SP[s]['roots']['numeric'], SP[s]['roots']['closed']))
    if not ok:
        fails.append(f'roots at {s}: numeric {SP[s]["roots"]["numeric"]} against closed {SP[s]["roots"]["closed"]}')
W = R['learning']['weight']
on_page('weight', f(med([v for row in W['20000']['point'] for v in row]), 2), f(med([v for row in W['60000']['point'] for v in row]), 2))

# backprop
BP = [r for r in R['backprop_link']['runs'] if r['offset'] == 0.01 and r['var_out'] == 1.0]
b1 = sum(r['cos_in'] >= 0.99 for r in BP)
on_page('B1', f'only {b1} of 20 reached it')
line('B1 verdict', b1 == 20, context=f'only {b1} of 20 reached it')
BC = [r for r in R['backprop_check']['runs'] if r['offset'] == 0.01]
on_page('B1 against the step-0.005 check',
        f"fell from {f(med([r['cos_in'] for r in BP]), 3)} (median; lowest {f(min(r['cos_in'] for r in BP), 3)}) at output variance 1 "
        f"to {f(med([r['cos_in'] for r in BC]), 3)} (median; lowest {f(min(r['cos_in'] for r in BC), 3)}) at 0.1")
cos_by_offset = [f(med([r['cos_in'] for r in R['backprop_link']['runs'] if r['offset'] == o and r['var_out'] == 1.0]), 3) for o in [1, 0.1, 0.01]]
if len(set(cos_by_offset)) != 1:
    fails.append(f'first-layer cosine differs by offset: {cos_by_offset}')
on_page('identity tolerance', 'the plan asked for 10⁻⁶', '(planned 10⁻⁶)')

# action
for row in R['action']['rows']:
    on_page(f"action {row['var_chi']}", f(row['dt']['ai_final'], 3), f(row['theory'], 3))
gaps = [row['dt']['max_gap'] for row in R['action']['rows']]
line('A2 verdict', all(a < b for a, b in zip(gaps, gaps[1:])), context='Line A2')

# sequences
M = R['sequences']['models']
s3 = sum(abs(tci(v)[0]) <= 0.02 for v in M['adaptation']['contrasts']['dev_ctr'])
on_page('S3', f'within ±0.02: {s3} of 36')
s2a = sum(tci(v)[0] < 0 for v in M['adaptation']['contrasts']['rep_change'])
on_page('S2', f'{s2a} of 36 settings negative')
leaks = R['sequences']['leaks']
s2t = sum(tci(v)[0] > 0 for v in M['transition_counter']['contrasts']['rep_change'])
on_page('S2 transition', f'{s2t} of {len(leaks)} leaks positive')

# sources read in the full pass (29 Dec 2026)
on_page('Todorovic 2012 conditions', 'MEG, 20 people analysed (24 tested), pairs of 20 ms pure tones', 'repetition attenuates at 40–60 ms, expectation at 100–200 ms')
on_page('Bogacz 2017 quotes', '“have oscillatory tendencies”', '“we denote it by a constant”', 'Friston (2005) imposed a minimum of 1 on estimated variances')
on_page('Solomon 2021 condition', 'a response to violations appeared only when they were told to look for them')
on_page('Friston 2008 speculative', 'calls its assignment of them to superficial and deep pyramidal cells speculative')
n += 1
if '[source]' in TEXT or '[source: abstract]' in TEXT:
    fails.append('a source mark on the page does not name its source')
PAGE = open(os.path.join(HERE, '..', '..', '..', '..', 'src', 'learn', 'data', 'topics', 'predcode.jsx'), encoding='utf-8').read()
n += 1
if 'PMC2660582' in PAGE or 'PMC2570625' not in PAGE:
    fails.append('Friston 2008 must link PMC2570625 (PMC2660582 is Free-energy and the brain)')

print(f'{n} checks, {len(fails)} failed')
for x in fails:
    print('FAIL', x)
sys.exit(1 if fails else 0)
