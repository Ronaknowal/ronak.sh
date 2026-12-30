"""Check that the Hebbian lesson's printed numbers and verdicts follow from the saved runs.
Run from the repository root: python -B docs/teaching/skill-conformance-review/hebbian-learning-synaptic-plasticity/check_claims.py
Reads public/learn-code/hebbian/results.json and the rendered page text in evidence/page-text.txt and
evidence/page-labels.txt (written by check_page.mjs ... text). Writes nothing in the repository.
Exits with status 1 if any check fails."""
import hashlib, json, math, os, subprocess, sys, tempfile
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'hebbian')
R = json.load(open(os.path.join(CODE, 'results.json'), encoding='utf-8'))
page = open(os.path.join(HERE, 'evidence', 'page-text.txt'), encoding='utf-8').read()
labels = open(os.path.join(HERE, 'evidence', 'page-labels.txt'), encoding='utf-8').read()
body, _, practice = page.partition('\nPractice\n')
practice, _, ending = practice.partition('\nFurther learning\n')
fails = []


def ok(cond, what):
    print(('PASS ' if cond else 'FAIL ') + what)
    if not cond:
        fails.append(what)


def has(s, what=None, where=page):
    ok(s in where, what or f'page says "{s}"')


med = lambda a: float(np.median([v for v in a if v is not None]))
f = lambda v, d: f'{v:.{d}f}'.replace('-', '−')
lo = lambda v, d: f(math.floor(v * 10 ** d + 1e-9) / 10 ** d, d)
hi = lambda v, d: f(math.ceil(v * 10 ** d - 1e-9) / 10 ** d, d)
sg = lambda v, d: ('+' if v > 0 else '') + f(v, d)

# ------------------------------------------------------------------ files
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ok(sha(os.path.join(CODE, 'hhlib.py')) == sha(os.path.join(ROOT, 'public', 'learn-code', 'firing', 'hhlib.py')), 'hhlib.py equals the Hodgkin-Huxley lesson\'s copy byte for byte')
with tempfile.TemporaryDirectory() as tmp:
    out = os.path.join(tmp, 'r.js')
    subprocess.run([sys.executable, '-B', os.path.join(HERE, 'make_results.py'), out], check=True, capture_output=True)
    ok(open(out, encoding='utf-8').read() == open(os.path.join(ROOT, 'src', 'learn', 'data', 'hebbian-results.js'), encoding='utf-8').read(), 'hebbian-results.js is exactly what make_results.py builds from results.json')

# ------------------------------------------------------------------ E1
A = R['e1_brakes']['apart']; Ru = A['rules']
has(f(A['lamQ'][0], 1) + ' (notes per bar)²', 'top eigenvalue of Q_x printed')
has('is ' + f(A['lamC'][0], 2), 'top eigenvalue of C_x printed')
has('cosine at least ' + lo(min(Ru['hebb']['cos_loud_at1000']), 4) + ' in every choir', 'plain Hebb direction bound (rounded down)')
ok(min(Ru['hebb']['cos_loud_at1000']) >= float(lo(min(Ru['hebb']['cos_loud_at1000']), 4)), 'plain Hebb bound true unrounded')
cov = Ru['cov']['cos_pc1']
has(f'at least .98 in {sum(v >= 0.98 for v in cov)} of 20', 'covariance rule count at .98')
L2 = sum(v >= 0.98 for v in cov) == 20 and Ru['cov']['grew_1e6'] == 20
ok(('failed narrowly' in page) == (not L2), f'line L2 verdict on the page matches ({"passed" if L2 else "failed"})')
ok(Ru['hebb']['grew_1e6'] == 20 and min(Ru['hebb']['cos_loud_at1000']) >= 0.99, 'line L1 passed as printed')
leak = lambda g: [v for v in Ru[f'leak{g}']['final_norm']]
ok(all(v > Ru['leak0.9']['norm_start'] for v in leak('0.9')) and all(v > Ru['leak0.98']['norm_start'] for v in leak('0.98')) and Ru['leak1.02']['shrank_1e2'] == 20 and Ru['leak1.1']['shrank_1e2'] == 20, 'line L3 passed as printed')
ok(all(v == 12 for v in Ru['clip']['at_top']), 'line L4: all 12 at the top in 20 of 20')
oc = Ru['oja_c']['cos_pc1']; L5 = sum(v >= 0.99 for v in oc) == 20 and all(abs(v - 1) < 0.01 for v in Ru['oja_c']['final_norm'])
has(f'at least .99 in {sum(v >= 0.99 for v in oc)} of 20', 'Oja centred count at .99')
ok(not L5, 'line L5 failed narrowly, as the closing table says')
X = R['e1_brakes']['cross']
top = lambda w: [i for i, v in enumerate(w) if v >= 0.9 * 0.75]
fourTop = sum(len(top(w)) == 4 for w in X['subtr_w'])
altos = sum(sorted(top(w)) == [0, 1, 2, 3] for w in X['subtr_w'])
L6 = sum(sorted(top(w)) == [0, 1, 2, 3] and all(v < 0.05 * 0.75 for i, v in enumerate(w) if i not in top(w)) for w in X['subtr_w'])
L6plan = sum(all(v >= 0.99 * 0.75 for v in w[:4]) and all(v < 0.05 * 0.75 for v in w[4:8]) for w in X['subtr_w'])
has(f'in {fourTop} of 20 choirs exactly four weights ended within 10 % of the top', 'four at the top count (looser count)')
has(f'the four altos in {altos} of 20', 'altos won count')
has('A looser count, chosen after the runs', 'the 10 % count is labelled as chosen after the runs')
has(f'It failed: {L6plan} of 20.', f'line L6 printed as failed with the planned count ({L6plan})')
has(f'came out in {L6} of 20 by that looser count', f'looser L6 count printed as such ({L6})')
has(f'tenors below 5 %: {L6plan} of 20 (planned 18): failed; {L6} by a looser count chosen after the runs', 'closing table L6 row: planned count first')
ok(L6plan < 18, 'line L6 really failed')
ratios = [g['tenors'] / g['altos'] for g in X['oja_groups']]
has('tenor-to-alto ratio was ' + f(med(ratios), 3), 'Oja ratio median')
for row in R['e1_brakes']['counted']:
    d = np.array(row['counted']) - np.array(row['oja'])
    from scipy import stats
    h = stats.t.ppf(0.975, 19) * d.std(ddof=1) / math.sqrt(20)
    lo_, hi_ = d.mean() - h, d.mean() + h
    v = 'better' if hi_ < 0 else ('level' if lo_ > -1 and hi_ < 1 else 'not settled')
    ok(v == row['verdict'], f'counted rule verdict at n={row["n"]} recomputed: {v}')
    has(f'{sg(d.mean(), 2)} [{sg(lo_, 2)}, {sg(hi_, 2)}]', f'interval printed at n={row["n"]}')
ok([r['verdict'] for r in R['e1_brakes']['counted']] == ['not settled', 'better', 'better', 'better'], 'opening\'s "not settled at 50, better at 200, 1,000 and 5,000" matches the verdicts')
has('not settled at 50 bars; better at 200, 1,000 and 5,000', 'opening states the counted-rule result')
has('at 50 bars the difference was not settled', 'answer states the 50-bar verdict as not settled')
has('at equal stored data from 200 bars on', 'readiness limits the claim to 200 bars and more')
ok('level in the noise' not in page and 'matched Oja' not in page, 'no "level" or "matched" claim at 50 bars')

# ------------------------------------------------------------------ E2
B = R['e2_songs']
has('selectivity ' + f(med(B['bcm']['sel']), 3) + ' (median of 20', 'BCM selectivity median')
ok(med(B['bcm']['sel']) >= 0.7 and sum(v >= 0.7 for v in B['bcm']['sel']) >= 16, 'line B1 passed')
ok(med(B['oja']['sel']) <= 0.2, 'line B2 passed')
fx1 = [r for r in B['fixed'] if r['theta'] == 1.0][0]
has(f'failed at 1</strong> ({fx1["died"] + fx1["ran_away"]} of 20)'.replace('</strong>', ''), 'line B3 printed as failed at 1')
ok(fx1['died'] + fx1['ran_away'] < 18 and all(r['died'] + r['ran_away'] >= 18 for r in B['fixed'] if r['theta'] != 1.0), 'line B3 fails only at 1')
has('the imprint (weights equal to the first bar heard), gave ' + f(med(B['imprint']['sel']), 3), 'imprint median')

# ------------------------------------------------------------------ E3
S1 = R['e3_section']['runs']
ok(all(r['section']['mean'] >= 0.9 and r['rest']['mean'] <= 0.6 and r['near_bounds'] >= 0.8 for r in S1), 'line S1 passed in 10 of 10')
has('between ' + lo(min(r['section']['mean'] for r in S1), 3) + ' and ' + hi(max(r['section']['mean'] for r in S1), 3), 'section range')
S2 = R['e3_rate']
ok(S2['settled_ratio'] < 1.2 and S2['frozen_ratio'] > 2, 'line S2 passed')
has('a ratio of ' + f(S2['settled_ratio'], 3), 'settled ratio printed')
D = [d for d in R['e3_drift']['delays'] if d['delay_ms'] == 10][0]
ok(all(v < 0 for v in D['groups']['echoes']['stdp']) and all(v > 0 for v in D['groups']['leaders']['stdp']), 'line S3 drift signs passed in 10 of 10')
ok(all(sum(v > 0 for v in D['groups']['echoes'][f'rate_rule_{b}ms']) >= 9 for b in (20, 50, 100)), 'line S3 rate rule positive for echoes at bins of 20 ms and more')
E = R['e3_echoes']['runs']
low = sum(r['echoes']['mean'] < 0.1 for r in E)
has(f'failed</strong>: {low} of 10'.replace('</strong>', ''), 'echo learning line printed as failed with count')
ok(low < 10, 'echo learning line really failed')
has('range ' + lo(min(r['echoes']['mean'] for r in E), 3), 'echo range printed from its lowest value')
has('pushes inputs that only echo the cell down at first; whether they stay down was not settled', 'opening echo claim limited to the drift')
ok('weakens inputs that only echo' not in page, 'no unconditional echo claim in the opening')
has('at identical weights the step alone changes the firing rate by about a third', 'time-step effect stated plainly')
has('A check run independently after the final runs (its program is not shipped)', 'check run labelled as independent, program not shipped')
ok('its program is not shipped' in open(os.path.join(CODE, 'data-provenance.md'), encoding='utf-8').read(), 'data-provenance.md says the check program is not shipped')
ok(abs(6.43 / 4.88 - 1) > 0.25 and abs(6.43 / 4.88 - 1) < 0.4, 'check-run rates 6.43 and 4.88 Hz differ by about a third')
has(f(med(D['post_rate_hz']), 1) + ' Hz (median of ten)', 'final drift runs\' rate printed')
txt = page
ok(txt.find('lag-0 convention') < txt.find('A second cause is possible'), 'numerical cause stated before the untested echo mechanism')
dr = [r['post_rate_hz'] for r in R['e3_section']['runs']] + [r['post_rate_hz'] for r in E] + [r['post_rate_hz'] for r in R['e3_balance']['runs'] if r['ratio'] == 1.05] + [r['settled_out_hz'] for r in S2['runs']]
has(f'with this window ({lo(min(dr), 1)} to {hi(max(dr), 1)} Hz over the final runs', 'singer rate range at the default window')
has('their pairs rise in a small bump just right of zero and their sum comes out positive', 'lone voices described as driving the singer')
ok(sum(v > 0 for v in D['groups']['alone']['stdp']) == 10, 'lone voices\' drift positive in 10 of 10')
src = open(os.path.join(CODE, 'stdp.py'), encoding='utf-8').read()
ok(src.find('dep = A_minus') < src.find('xpre += pre') < src.find('pot = A_plus * xpre'), 'stdp.py: depression read before the pre trace rises, potentiation after: a same-step pair counts as pre before post')
has('counts a pre and a post spike in the same time step as pre before post', 'section 9 states the lag-0 convention')
labsrc = open(os.path.join(ROOT, 'src', 'learn', 'components', 'lesson-labs', 'hebbian-reading-flow', 'HebbLabs.jsx'), encoding='utf-8').read()
ok('const dw = lag >= 0 ? Math.exp(-lag / 20)' in labsrc and 'our program counts the pair as pre before post' in labsrc, 'window lab: lag 0 gives +A₊ and its readout says so (shown only at lag 0)')
cg = D['correlogram']; edges = cg['edges_ms']; cen = [(a + b) / 2 for a, b in zip(edges[:-1], edges[1:])]
W = lambda t: math.exp(-t / 20) if t > 0 else -1.05 * math.exp(t / 20)
for g in ('leaders', 'echoes', 'alone'):
    s = sum(v * W(t) for v, t in zip(cg['pairs_per_s_per_ms'][g], cen))
    has(sg(s, 3), f'correlogram sum for {g} printed')
    ok(abs(s - cg['drift_run0'][g]) < 0.15 * abs(cg['drift_run0'][g]) + 0.02, f'correlogram sum for {g} close to the drift counted over every pair ({s:.3f} vs {cg["drift_run0"][g]:.3f})')

# ------------------------------------------------------------------ E4
N = R['e4_nod']
first = lambda d, rule, tau=None: [r for r in N if r['delay_s'] == d and r['rule'] == rule and r['tau_elig_s'] == tau][0]['first']
ok(all(r['first'] >= 18 for r in N if r['rule'] == 'trace' and r['tau_elig_s'] >= r['delay_s']), 'line T1 passed')
ok(all(r['first'] <= 4 for r in N if r['rule'] != 'trace' or r['tau_elig_s'] <= r['delay_s'] / 10), 'line T2 passed')
has(f'in {first(1, "trace", 1)} of 20 choirs at a 1 s trace', 'nod count at 1 s')

# ------------------------------------------------------------------ budget sentence
spk = sum(R[p]['cpu_s'] for p in ('e3_section', 'e3_rate', 'e3_echoes', 'e3_drift', 'e3_balance'))
cpu = spk + 140
has(f'about {round(cpu / 60)} processor minutes: {round(spk)} s of spiking runs', 'processor minutes printed')
ok(abs(cpu - 960 - 5) < 2, f'the 960 s mark passed by about 5 s ({cpu - 960:.1f} s), as the page says')
has('passed the mark of 16 minutes by about 5 seconds, and we did not stop to ask', 'budget overrun stated')
prov = open(os.path.join(CODE, 'data-provenance.md'), encoding='utf-8').read()
ok('140' in prov and '14 s' in prov, 'data-provenance.md records the 140 s outside results.json and the 14 s timing job')
has('the files’ times cannot show that order', 'cut order stated as not shown by file times')

# ------------------------------------------------------------------ symbols and wording added in closure
for t in ('Biologically Plausible Learning Rules', 'Computational Models of Memory', 'Neuromorphic Computing'):  # published since: no longer marked planned
    has(t, f'link shown: {t}')
    ok(f'{t} (planned)' not in page, f'published link not marked planned: {t}')
jsx = open(os.path.join(ROOT, 'src', 'learn', 'data', 'topics', 'hebbian.jsx'), encoding='utf-8').read()
ok('read sections 1 to 11 and the answer in section 13' in jsx and '<H2>{"13. The answer' in jsx, 'reader route (an opening note, outside the extracted text) includes sections 9 to 11 and names section 13')
has('fixed leak at 0.98 λ₁(Qₓ)', 'leak named by the eigenvalue of Q_x', where=page + labels)
ok('0.98 λ₁\n' not in labels and 'leak 0.98 λ₁ ' not in page, 'no bare λ₁ for the leak')
has('schematic, not data', 'window shapes marked schematic', where=labels)
for t in ('ordered Hebbian (this page)', 'anti-Hebbian (mormyrid lobe)'):
    has(t, f'window shape drawn: {t}', where=labels)
ok('η = ' not in labels and 'Δw = η' not in labels, 'no bare η in drawing labels')

# ------------------------------------------------------------------ sources read in the full pass (Dec 2026)
# Each value is as the source's text reads (abstract or the page read), recorded in research.md's source log;
# the page must print it, in the paragraph that names that source, and the drawing labels must not contradict it.
para = lambda phrase: next((q for q in page.split('\n') if phrase in q), '')
for phrase, src in [('4 to 8 contacts per connection', 'Markram et al. 1997'), ('mean 5.5, 19 connections', 'Markram et al. 1997'),
                    ('basal (63 %)', 'Markram et al. 1997'), ('apical oblique (27 %)', 'Markram et al. 1997'),
                    ('at 32 to 34 °C', 'Markram et al. 1997'), ('80 to 150 ms before the postsynaptic spike', 'Feldman 2012'),
                    ('spike timing is just one of several factors', 'Feldman 2012'), ('anaesthetised rabbits', 'Bliss and Lømo 1973')]:
    ok(phrase in page and src in para(phrase), f'source number "{phrase}" printed beside [source: {src}]')
mk = dict(lo=4, hi=8, mean=5.5, n=19, basal=63, oblique=27)   # Markram et al. 1997, abstract
ok(mk['basal'] + mk['oblique'] <= 100 and mk['lo'] <= mk['mean'] <= mk['hi'], 'Markram contact numbers are consistent')
ok('[source]' not in page, 'no bare [source] tag left on the page')
ok('Not read' in para('Oja (1982), A simplified') or 'Not read' in page.split('Oja (1982)')[-1][:400], 'Oja 1982 named in the references as not read, with the reason')

# ------------------------------------------------------------------ practice leaks
answers = ['0.0065', '0.0043', '0.032', '1.105', '0.905', '86 runs', '0.424', '0.45', '+5 A₊', '1.031', '1.212', '1.453', '0.873', '0.920', '0.948', '0.646', '0.709', '0.6875', '0.5375']
import re
whole = lambda a, t: re.search(r'(?<![0-9.])' + re.escape(a) + r'(?![0-9])', t) is not None   # a number, not part of a longer one
for a in answers:
    ok(not whole(a, body) and not whole(a, labels), f'practice answer {a} is not in the body or drawing labels')
# lab states that print numbers: the window lab (e^(-lag/20) at even lags, four ratios) and the nod drawing (e^(-d/tau))
window_vals = {f'{math.exp(-k / 20):.3f}' for k in range(2, 61, 2)} | {f'{r * math.exp(-k / 20):.3f}' for r in (0.95, 1.0, 1.05, 1.1) for k in range(2, 61, 2)}
nod_vals = {f'{math.exp(-d / t):.2f}' for d in (0.5, 1, 2) for t in (0.1, 0.3, 1, 3, 10)}
for a in ('0.646', '0.709', '0.424'):
    ok(a not in window_vals, f'practice value {a} is not a state of the window lab')
ok('0.45' not in nod_vals, 'practice value 0.45 is not a state of the nod drawing')

# ------------------------------------------------------------------ words
for w in ('undefined', 'NaN', 'Infinity', 'reviewer', 'coordinator', 'retained', 'supplied', 'fixture', 'canonical', 'AppData', 'Users'):
    ok(w not in page and w not in labels, f'the page does not say "{w}"')
for fn in os.listdir(CODE):
    if fn.endswith(('.py', '.md', '.txt')):
        t = open(os.path.join(CODE, fn), encoding='utf-8').read()
        for w in ('reviewer', 'coordinator', 'AppData', 'C:/', 'retained', 'supplied', 'fixture'):
            ok(w not in t, f'{fn} does not say "{w}"')

print()
print(f'{len(fails)} failed' if fails else 'all checks passed')
sys.exit(1 if fails else 0)
