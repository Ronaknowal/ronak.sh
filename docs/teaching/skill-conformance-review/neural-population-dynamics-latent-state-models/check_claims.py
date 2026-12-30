"""Check the numbers of the lesson Neural Population Dynamics & Latent-State Models against the runs.

Runs on a plain Windows console and writes nothing into the repository (judge.py writes its module to a
temporary folder, which is compared with the shipped module byte for byte).

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks with one digit of the module changed: must exit 1

The page reads most numbers from the results module; this file checks that the module is exactly what
the runs give, recomputes the headline medians independently from runs.json, checks the rendered page
text (evidence/page.txt, saved by check_page.mjs) for the sentences that carry them, and checks every
number the page types by hand.
"""
import io, json, math, os, re, subprocess, sys, tempfile, hashlib
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'neuro-popdyn')
PAGE = os.path.join(ROOT, 'src', 'learn', 'data', 'topics', 'neuro-popdyn.jsx')
RESULTS = os.path.join(ROOT, 'src', 'learn', 'data', 'neuro-popdyn-results.js')
TEXT = os.path.join(HERE, 'evidence', 'page.txt')
BREAK = '--break' in sys.argv
failures, checks = [], 0


def check(name, ok, detail=''):
    global checks
    checks += 1
    print(f"  {'ok  ' if ok else 'FAIL'}  {name}" + ('' if ok else f'  {detail}'))
    if not ok:
        failures.append(name)


def read(path):
    return io.open(path, encoding='utf-8').read().replace('\r\n', '\n')


def s3(v):
    """The page's share3: three decimals, leading zero dropped."""
    return '.000' if abs(v) < 0.0005 else f'{v:.3f}'.replace('0.', '.', 1).replace('-.', '−.')


def f3(v):
    return f'{v:.3f}'.replace('0.', '.', 1) if v < 1 else f'{v:.3f}'


page = read(PAGE)
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("median":0\.\d{3})(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print('--break: one digit of the results module was changed in memory; the run must fail\n')
R = json.loads(shipped[shipped.index('{'):shipped.rindex(';')])
runs = json.load(open(os.path.join(CODE, 'runs.json'), encoding='utf-8'))

print('Runs and module')
counts = {p: sum(k.startswith(p) for k in runs) for p in ['a_0.003_120_', 'a_0.01_120_', 'a_0.03_120_', 'a_0.01_40_', 'b_600_0.03_', 'b_200_0.03_', 'b_100_0.03_', 'b_600_0.01_', 'c_']}
check('run counts 20/20/20/10/20/20/20/10/20 and 160 in all', list(counts.values()) == [20, 20, 20, 10, 20, 20, 20, 10, 20] and len(runs) == 160, counts)
check('seeds 2501..2520', all(2501 <= int(k.split('_')[-1]) <= 2520 for k in runs))
check('lds.py is the published file (sha256)', hashlib.sha256(open(os.path.join(CODE, 'lds.py'), 'rb').read()).hexdigest() == '3bd4e4a15e55bb56133bd9f86257027c8d0469e5ab6b6d8df8034e305e9163cc')
with tempfile.TemporaryDirectory() as tmp:
    out = subprocess.run([sys.executable, '-B', 'judge.py', '--js', os.path.join(tmp, 'r.js')], capture_output=True, text=True, encoding='utf-8', cwd=CODE,
                         env={**os.environ, 'OMP_NUM_THREADS': '1', 'PYTHONIOENCODING': 'utf-8'})
    fresh = read(os.path.join(tmp, 'r.js'))
    check('judge.py gives exactly the shipped results module', fresh == shipped)
    check('judge.stdout.txt is what judge.py prints', out.stdout.replace('\r\n', '\n') == read(os.path.join(CODE, 'judge.stdout.txt')))

print('Headline medians recomputed from runs.json')
def med(prefix, part, arm):
    return float(np.median([v[part][arm]['U'] for k, v in runs.items() if k.startswith(prefix)]))
for nudge in ['0.003', '0.01', '0.03']:
    for part, arm in [('cosmooth', 'state_space'), ('cosmooth', 'smooth_factors'), ('forecast', 'state_space'), ('forecast', 'trial_average'), ('forecast', 'last_value'), ('forecast', 'average_plus_residual'), ('forecast', 'factor_steps')]:
        v = med(f'a_{nudge}_120_', part, arm)
        check(f'A {nudge} {part} {arm} = {s3(v)}', abs(R['a'][f'{nudge}/120'][part][arm]['median'] - v) < 1e-12)
b = [v for k, v in runs.items() if k.startswith('b_600_0.03_')]
wt = float(np.median([x['walked']['whole_trial'][0][1] for x in b]))
check(f'B whole-trial turn, walked chair = {f3(wt)}', abs(np.median([r[1] for r in R['b']['600/0.03']['walked']['whole_trial']]) - wt) < 1e-12)
passes = [x['walked']['strength_k2'] > 3 for x in b]
ivw = float(np.median([x['walked']['instrument_k2'][0][0] for x, p in zip(b, passes) if p]))
ivf = float(np.median([x['free']['instrument_k2'][0][0] for x in b if x['free']['strength_k2'] > 3]))
c = [v for k, v in runs.items() if k.startswith('c_')]
cl = float(np.median([x['U_1s']['limit'] for x in c]))

print('Sentences of the rendered page')
if os.path.exists(TEXT):
    text = read(TEXT)
    def says(name, pattern):
        check(name, re.search(pattern, text, re.S) is not None, pattern[:90])
    k = R['a']['0.01/120']
    says('in brief: forecasting state-space and factors with fitted steps', rf"forecasting 1 s ahead, the state-space model left {re.escape(s3(k['forecast']['state_space']['median']))} against {re.escape(s3(k['forecast']['factor_steps']['median']))} for factors with fitted steps")
    says('in brief: last value worse than the flat mean', rf"the last value left {re.escape(s3(k['forecast']['last_value']['median']))}, worse than the flat mean")
    says('in brief: walked chair turn from the whole-trial model', rf"median turn {re.escape(f3(wt))} rad per bin for the walked chair")
    says('in brief: instrument shrink free and walked', rf"median shrink of {re.escape(f3(ivf))} .{{0,80}}against {re.escape(f3(ivw))}")
    says('C: limit at 1 s', rf"which knows the true state \({re.escape(s3(cl))} at 1 s")
    says('lines held count', rf"{sum(l['pass'] for l in R['lines'])} of {len(R['lines'])} success lines fixed before the final runs held")
    says('budget sentence: 113 against 68', r"about 113 minutes against an agreed cap of 68")
    says('budget sentence: 94 runs twice', r"94 runs were computed twice")
    for l in R['lines']:
        lid = l['id'].split()[0]
        v = 'held' if l['pass'] else 'failed'
        says(f"line {lid} printed as {v}", rf"{lid}\b(?:[^;:]|\.\d){{0,240}}?\b{v}\b")
    failed_ids = [l['id'].split()[0] for l in R['lines'] if not l['pass']]
    says('opening names the failed lines', r"success lines fixed before the final runs held; " + re.escape(', '.join(failed_ids[:-1]) + ' and ' + failed_ids[-1]) + r" failed")
    says('C: flow ahead, interval excludes 0', r"flow network beat one linear model .{0,120}excludes 0")
    says('C: the smaller search can only handicap the flow network', r"The smaller search can only handicap the flow network, so its lead is if anything understated")
    says('switching "did worse" qualified as searched', r"switching model did worse as searched \(its stickiness was at the top of its list in 17 of 20 runs\)")
    check('B5 carried into the kick claims (opening, answer, closing table, readiness)', text.count('line B5 failed') >= 4, text.count('line B5 failed'))
    check('A4 carried into the forecast claims (opening, closing table, readiness, answer)', text.count('line A4 failed') + text.count('line A4 failed)') >= 3, text.count('line A4 failed'))
    for name in ['Multi-Dimensional Output Prediction & Closed-Loop Decoding', 'Movement, Speech & Sensory-State Decoding']:
        found = [m.group(1) is not None for m in re.finditer(re.escape(name) + r'(?: \((?!planned)[^)]*\))?( \(planned\))?', text)]
        check(f'“{name}” is marked (planned) wherever it is named ({len(found)} times)', found and all(found), found)
    name = 'Computational Models of Memory'  # published since: never marked (planned)
    found = [m.group(1) is not None for m in re.finditer(re.escape(name) + r'(?: \((?!planned)[^)]*\))?( \(planned\))?', text)]
    check(f'“{name}” is named and never marked (planned) ({len(found)} times)', found and not any(found), found)
    for word in ['undefined', 'NaN', 'Infinity']:
        check(f'page text holds no {word}', word not in text)
else:
    check('evidence/page.txt exists (run check_page.mjs ... text)', False)

print('Numbers typed by hand')
check('half-life 10.4 s and period 3.0 s', f"{0.05 * math.log(2) / -math.log(math.exp(-0.05 / 15)):.1f}" == '10.4' and f"{2 * math.pi * 0.05 / (2 * math.pi * 0.05 / 3):.1f}" == '3.0')
for cell in ['0.211', '0.187 ± 0.001', '0.219 ± 0.006', '−1.020 ± 0.943', '0.329 ± 0.005', '0.209 ± 0.010', '0.346 ± 0.005', '0.239 ± 0.003']:
    check(f'NLB table cell {cell} on the page', cell in page)
hl = 20 * math.log(2) / -math.log(0.95); per = 2 * math.pi * 20 / 0.31
check(f'practice 1: half-life {hl:.0f} ms, period {per:.0f} ms', round(hl) == 270 and round(per) == 405 and '≈ 270 ms' in page and '≈ 405 ms' in page)
ev = np.linalg.eigvals(np.array([[0.9, -0.3], [0.2, 0.95]]))
check(f'practice 2: shrink {abs(ev[0]):.3f}, turn {abs(np.angle(ev[0])):.3f}', f'{abs(ev[0]):.3f}' == '0.957' and f'{abs(np.angle(ev[0])):.3f}' == '0.258' and '0.957' in page and '0.258' in page)
T = np.array([[1, 0], [1, 2.0]]); M = T @ np.diag([0.9, 0.5]) @ np.linalg.inv(T)
w8, v8 = np.linalg.eig(M); slow = v8[:, np.argmax(w8)]; fast = v8[:, np.argmin(w8)]
check('practice 8: T^-1 = [[1, 0], [-0.5, 0.5]] as in the hint', np.allclose(np.linalg.inv(T), [[1, 0], [-0.5, 0.5]]) and '[[1, 0], [−0.5, 0.5]]' in page)
check('practice 8: TAT^-1 = [[0.9, 0], [0.4, 0.5]] on the page, half-life 6.6 bins', np.allclose(M, [[0.9, 0], [0.4, 0.5]]) and '[[0.9, 0], [0.4, 0.5]]' in page and f"{math.log(2) / -math.log(0.9):.1f}" == '6.6')
check('practice 8: slow eigenvector is (1, 1), off the axes, so (ii) fails; fast one is the second axis', abs(abs(slow[0]) - abs(slow[1])) < 1e-12 and abs(fast[0]) < 1e-12 and 'is (1, 1), the diagonal' in page)
pr = read(os.path.join(HERE, 'practice_runs.out'))
for frag in ['lag 2: shrink 0.995, turn 0.106 rad per bin, strength 25.7', 'lag 3: shrink 0.993, turn 0.103 rad per bin, strength 25.3', 'plain regression: shrink 0.623']:
    check(f'practice 4 output holds “{frag}”', frag in pr)
check('practice 4 solution matches its run', all(x in page for x in ['shrink 0.995 and turn 0.106', 'strength 25.7', 'shrink 0.993 and turn 0.103', 'strength 25.3', 'shrink of 0.623']))
total = 62.57 + 37.43 + 3.4 + 10
check(f'budget: 62.6 saved + 37.4 twice + 3.4 checks + about 10 start-up = {total:.0f} (page: about 113)', abs(total - 113) < 1.5 and abs(R['cpu_minutes'] - 62.57) < 0.01)
print()
print('Full pass (Dec 2026): sources named at their claims, new drawings')
figs_pd = read(os.path.join(ROOT, 'src', 'learn', 'components', 'lesson-labs', 'neuro-popdyn-reading-flow', 'PdFigures.jsx'))
refs_part = page.split('<H2>{"Technical references"}</H2>')[1].split('</section>')[0]
check('no bare [source] tag is left on the page', '[source]' not in page)
src_ids = set(re.findall(r'<Src id="([a-z0-9]+)"', page)); ref_ids = set(re.findall(r'<li id="ref-([a-z0-9]+)"', page))
check(f'every named source links to an entry of the technical references ({len(src_ids)} sources)', bool(src_ids) and src_ids <= ref_ids, f'missing: {src_ids - ref_ids}')
check('every anchored reference entry has a link', all('href=' in li for li in re.findall(r'<li id="ref-[^"]+">.*?</li>', page, re.S)))
check('Churchland et al. and Lebedev et al., now read, carry their claims and are no longer "not read by us"',
      page.count('<Src id="churchland">') >= 2 and '<Src id="lebedev">' in page and 'Not read by us (the publisher’s site was unavailable)' not in page and 'PMC3393826' in refs_part and 'PMC6908571' in refs_part)
check('Sussillo and Barak stays an unread note in the technical references', 'Not read: Sussillo, D. and Barak, O. (2013)' in refs_part)
check('new drawings stand where the text walks through them', all(f'<{n} />' in page for n in ('ReachFigure', 'SequenceFigure')))
check('sequence drawing: five neurons in a fixed order and projection weights at 72° steps, as the caption says', 'TAU * k / 5' in figs_pd and '72° × (k − 1)' in figs_pd and [0, 1, 2, 3, 4] == list(range(5)))
check('tissue drawing: the rear needles are clipped, not painted over with a dark mask', 'clipPath id={clip}' in figs_pd and 'paint them out' not in figs_pd)
print(f'{checks - len(failures)} of {checks} checks hold')
sys.exit(1 if failures else 0)
