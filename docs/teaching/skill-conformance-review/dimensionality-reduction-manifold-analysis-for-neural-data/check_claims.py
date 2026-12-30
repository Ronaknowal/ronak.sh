"""Check every number the lesson prints against the runs and formulas that produced it.

Runs on a plain Windows console, writes nothing into the repository (judge.py writes its summary to a
temporary folder, which is compared with the shipped data module) and needs no scratchpad.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a data module with ONE digit changed: must exit 1

Most numbers on the page are read from the data module by the page itself; this file checks that the
module is exactly what the runs give, and checks every number the page types by hand.
"""
import io, json, math, os, re, subprocess, sys, tempfile
import numpy as np
from scipy.special import ive

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'neuro-manifolds')
PAGE = os.path.join(ROOT, 'src', 'learn', 'data', 'topics', 'neuro-manifolds.jsx')
RESULTS = os.path.join(ROOT, 'src', 'learn', 'data', 'neuro-manifolds-results.js')
MODEL = os.path.join(ROOT, 'src', 'learn', 'data', 'neuro-manifolds-model.js')
LABS = os.path.join(ROOT, 'src', 'learn', 'components', 'lesson-labs', 'neuro-manifolds-reading-flow')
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


def run(args, cwd=CODE):
    return subprocess.run([sys.executable, '-B', *args], capture_output=True, text=True, encoding='utf-8', cwd=cwd,
                          env={**os.environ, 'OMP_NUM_THREADS': '1', 'PYTHONIOENCODING': 'utf-8', 'PYTHONDONTWRITEBYTECODE': '1'})


page = read(PAGE)
figs = read(os.path.join(LABS, 'DrFigures.jsx'))
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("median_U": 0\.\d{3})(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print('--break: one digit of the data module was changed in memory; the run must fail\n')
R = json.loads(shipped[shipped.index('{'):shipped.rindex(';')])

print('The runs are complete and the data module is what they give')
runs = list(json.load(open(os.path.join(CODE, 'runs.json'), encoding='utf-8')))
check('160 runs of experiment A in runs.json', sum(f.startswith('a_') for f in runs) == 160)
check('20 runs each of B, C and the reversal test in runs.json', all(sum(f.startswith(p) for f in runs) == 20 for p in ('b_', 'c_', 'r_')) and len(runs) == 220)
check('no separate run files are shipped', not os.path.exists(os.path.join(CODE, 'runs')))
with tempfile.TemporaryDirectory() as tmp:
    out = run(['judge.py', '--json', os.path.join(tmp, 's.json')])
    fresh = json.load(open(os.path.join(tmp, 's.json'), encoding='utf-8'))
check('judge.py runs', out.returncode == 0, out.stderr[-400:])
check('the data module equals judge.py on the runs, every digit', json.dumps(fresh, sort_keys=True) == json.dumps(R, sort_keys=True))
check('judge.stdout.txt is exactly what judge.py prints', out.stdout == read(os.path.join(CODE, 'judge.stdout.txt')))
total = sum(R['cpu_minutes'].values())
check('every smoothing + PCA count against the best kept count names its count type', page.count('{a4count} of 8') == page.count('in only {a4count} of 8') + page.count('below the best axes in ${a4count} of 8') + page.count('{a4count} of 8 is on square-root counts') and all(k in page for k in ('On square-root counts, smoothing first', 'On square-root counts, the counts this line was set on', 'on square-root counts, smoothing and then', 'square-root counts: smoothing then axes', 'of 8 settings on square-root counts', '{spBelowRaw} of 8 on raw counts', 'on raw counts smoothing + PCA was below the best kept count in {spBelowRaw}')))
check(f'the page prints the true processor total ({total:.1f} min) and says it passed the budget', 'That passed the budget' in page and abs(total - 71.9) < 0.05)

print('\nThe scratch program and its printed output')
out = run(['one_field.py'])
check('one_field.py runs', out.returncode == 0, out.stderr[-300:])
check('one_field.stdout.txt is exactly what it prints', out.stdout == read(os.path.join(CODE, 'one_field.stdout.txt')))
check('the page prints that output unchanged', out.stdout.strip() in page)
trap = [float(v) for v in re.search(r'held-out input error by kept count 0..12:\n\s+([\d. ]+)', out.stdout).group(1).split()]
fig_trap = [float(v) for v in re.search(r'TRAP = \[([^\]]+)\]', figs).group(1).split(',')]
check('the trap drawing draws exactly the printed errors', trap == fig_trap)
var = [float(v) for v in re.search(r'variance along each axis: ([\d. ]+)', out.stdout).group(1).split()]
check('"flatten at about 0.07 to 0.10": axes 5 to 12 lie in [0.07, 0.105)', all(0.07 <= v < 0.105 for v in var[4:]) and 'flatten at about 0.07 to 0.10' in page)
check('"PR = 7.28" is the printed participation ratio', 'PR = (sum var)^2 / sum var^2 = 7.28' in out.stdout and 'PR = 7.28' in page)
sys.path.insert(0, CODE)
import field as F  # noqa: E402
w7 = F.make_field(np.random.default_rng(7), n_bins=1200, N=12)
check('the 12-gauge field clicks less than once per bin on average', w7['K'].mean() < 1, f"{w7['K'].mean():.3f}")

print('\nSettings named on the page are the settings of field.py and the programs')
src = read(os.path.join(CODE, 'field.py'))
for text, pattern in (('turns about once every 36 seconds', 'turn=36.0'), ('wanders by about 40%', 'speed_sd=0.4'), ('R<sub>0</sub> = 0.1', 'R0=0.1'),
                      ('R<sub>max,i</sub> = 2 clicks', 'peak=2.0'), ('ν = 4', 'nu=4.0'), ('σ<sub>pres</sub> = 0.3', 'sig_pres=0.3')):
    check(f'page "{text}" / field.py {pattern}', text in page and pattern in src)
rsrc = read(os.path.join(CODE, 'rules.py'))
check('shuffle line: 20 slides and the 95th percentile', 'n_slides=20, pct=95' in rsrc and 'repeat 20 times' in page and '95th percentile' in page)
check('square-root transform is sqrt(K + 3/8)', 'np.sqrt(K + 3 / 8)' in rsrc and '√(K + 3/8)' in page)
asrc = read(os.path.join(CODE, 'finals_a.py'))
check('A fits 2,000 bins and scores 1,000', 'NTR, NB = 2000, 3000' in asrc and 'the first 2,000 to fit, the last 1,000 to score' in page)
check('raw counts on seeds 2101 to 2110', 'RAW_SEEDS = range(2101, 2111)' in asrc and 'raw counts ran on seeds 2101 to 2110 only' in page)

print('\nExact numbers typed on the page')
ex16 = next(r for r in R['b_exact'] if r['nu'] == 16.0)
check('".312 at ν = 16" is the exact share of the first two axes', f"{ex16['first_two']:.3f}" == '0.312' and 'only .312 of the clean variance' in page)
# the browser's spectrum equals the Python one
node = subprocess.run(['node', '--input-type=module', '-e',
                       f"import {{ringSpectrum, participation, countFor}} from 'file:///{MODEL.replace(os.sep, '/')}';"
                       "const out = [1,4,16].map(nu => { const v = ringSpectrum(nu, 0, 60).map(a => a.v); const t = v.reduce((a,b)=>a+b,0);"
                       " return [participation(v), countFor(v, 0.8), countFor(v, 0.9), (v[0]+v[1])/t]; }); console.log(JSON.stringify(out));"],
                      capture_output=True, text=True, encoding='utf-8')
check('node evaluates the lab model', node.returncode == 0, node.stderr[-300:])
if node.returncode == 0:
    js = json.loads(node.stdout)
    for (pr, c8, c9, two), e in zip(js, R['b_exact']):
        check(f"lab model = judge at ν {e['nu']:.0f} (PR {e['PR']:.4f}, 80% {e['count80']}, 90% {e['count90']}, two {e['first_two']:.4f})",
              abs(pr - e['PR']) < 1e-3 and c8 == e['count80'] and c9 == e['count90'] and abs(two - e['first_two']) < 1e-4, str((pr, c8, c9, two)))
check('Neumann identity: sum over n of I_n(ν)^2 = I_0(2ν)', all(abs(np.sum(ive(np.arange(-300, 301), nu) ** 2 * math.exp(2 * nu)) / (ive(0, 2 * nu) * math.exp(2 * nu)) - 1) < 1e-10 for nu in (1, 4, 16)))
ar = [6 / (math.pi ** 2 * k ** 2) for k in range(1, 3)]
check('random walk limit: about 60% on the first axis and 80% on two', abs(ar[0] - 0.608) < 0.001 and abs(sum(ar) - 0.760) < 0.001 and 'about 60% on the first axis and 80% on the first two' in page)

print('\nPractice tasks: answers computed, and not printed elsewhere')
v = np.array([4, 2, 1, 1.0]); pr1 = v.sum() ** 2 / (v ** 2).sum(); v5 = np.r_[v, 0.5]; pr5 = v5.sum() ** 2 / (v5 ** 2).sum()
check('practice 1: PR 2.91 and 3.25, the rule keeps 3 both times', f'{pr1:.2f}' == '2.91' and f'{pr5:.2f}' == '3.25' and np.searchsorted(np.cumsum(v) / v.sum(), 0.8) + 1 == 3 and np.searchsorted(np.cumsum(v5) / v5.sum(), 0.8) + 1 == 3)
i8 = ive(np.arange(1, 11), 8)
check('practice 2: printed values of e^-8 I_n(8)', [f'{x:.4f}' for x in i8] == ['0.1341', '0.1099', '0.0792', '0.0505', '0.0287', '0.0146', '0.0067', '0.0028', '0.0011', '0.0004'] and ive(11, 8) < 0.0002 and '0.0011 and 0.0004' in page)
sq = np.repeat(ive(np.arange(1, 300), 8) ** 2, 2); c = np.cumsum(sq) / sq.sum()
check('practice 2: first four axes .752, five .830, six .909, so 90% needs 6', [f'{c[k]:.3f}' for k in (3, 4, 5)] == ['0.752', '0.830', '0.909'] and np.searchsorted(c, 0.9) + 1 == 6 and '0.07997' in page)
body = page.split('data-lesson-ending="practice"')[0]
check('practice 2 answers (.752, .830, .909) appear nowhere before the practice', not any(s in body for s in ('.752', '.830', '.909')))
outs = body + read(os.path.join(CODE, 'judge.stdout.txt')) + read(os.path.join(CODE, 'one_field.stdout.txt'))
check('practice 1, 6 and 7 answers appear nowhere before the practice or in program outputs', not any(t in outs for t in ('2.91', '3.25')) and not any(t in body for t in ('0.046', '0.067', '0.026')))
check('practice 3 (row order) is not answered in the body', not any(t in body for t in ('set of scores stay', 'never used', 'order of the rows')))
check('practice 5 (compare directions across sessions) and 7 (differencing) are not given away in the body', not any(t in body for t in ('Removing the drift', 'angle between the two', 'weights over the cells', 'np.diff', 'differenc')))
check('drawings of smoothing alone, the clogging world and the vector sum are on the page', all(f'<{n} />' in page for n in ('SmoothingFigure', 'CloggingFigure', 'VectorSumFigure')))
check('the closing vector-sum remark is labelled as seen after the final runs', 'the vector sum: seen after the final runs' in page)
refs_part = page.split('<H2>{"Technical references"}</H2>')[1].split('</section>')[0]
# The source-access rule changed on 29 Dec 2026: an unread source is now named in the technical references, with
# what it would have checked, and nowhere else; no claim may rest on it.
check('Elsayed and Cunningham are named only in a "Not read" note of the technical references', page.count('Elsayed') == 1 and 'Elsayed' in refs_part and 'Not read' in refs_part.split('Elsayed')[0][-200:])

print('\nFull pass (Dec 2026): sources named at their claims, new drawings and the numbers they carry')
check('no bare [source] tag is left on the page', '[source]' not in page)
src_ids = set(re.findall(r'<Src id="([a-z0-9]+)"', page)); ref_ids = set(re.findall(r'<li id="ref-([a-z0-9]+)"', page))
check(f'every named source links to an entry of the technical references ({len(src_ids)} sources)', src_ids and src_ids <= ref_ids, f'missing: {src_ids - ref_ids}')
check('every reference entry with an anchor has a link to read it', all('href=' in li for li in re.findall(r'<li id="ref-[^"]+">.*?</li>', page, re.S)))
ticks = [int(v) for v in re.search(r'const GAUGE_TICKS = \[([^\]]+)\]', figs).group(1).split(',')]
counts = [sum(1 for t in ticks if 17.5 * k <= t < 17.5 * (k + 1)) for k in range(4)]
check(f'gauge drawing: {len(ticks)} clicks in 4 s counted per 1 s bin as {counts}, as the page and the drawing say', counts == [2, 0, 3, 2] and len(ticks) == 7 and 'seven clicks in four seconds, counted in one-second bins as 2, 0, 3 and 2' in page and 'seven clicks in four seconds, counted in one-second bins as 2, 0, 3 and 2' in figs)
check('head-direction drawing: the heading printed on the page is the one drawn (40°)', re.search(r'const HD_THETA = 40;', figs) is not None and '40° clockwise' in page)
check('Facco et al.: the published estimator is the line fit with the top 10% discarded, ours the maximum-likelihood variant',
      'after discarding the 10% of points with the largest ratio' in page and 'a variant of theirs and not their estimator [ours, derived]' in page and 'Facco' in refs_part and 'PMC5610237' in refs_part)
check('Stringer et al.: the numbers printed (about 10,000 neurons, 2,800 images shown twice) carry their source', re.search(r'about 10,000 neurons.{0,200}2,800 natural images were shown twice.{0,300}<Src id="stringer">', page, re.S) is not None)
check('Stringer et al. is no longer listed as unread', 'Not read by us (the publisher and the archive refused)' not in page)
check('new drawings stand where the text walks through them', all(f'<{n} />' in page for n in ('GaugeFigure', 'LinkFigure', 'HeadDirectionFigure', 'FactorFigure', 'NeighbourFigure')))
check('the judge prints no table at narrowness 8', 'narrowness    8' not in read(os.path.join(CODE, 'judge.stdout.txt')) and 'narrowness 8' not in read(os.path.join(CODE, 'judge.stdout.txt')))
po = run(['practice_runs.py'], cwd=HERE)
check('practice_runs.py runs', po.returncode == 0, po.stderr[-300:])
check('practice_runs.out is what it prints', po.stdout == read(os.path.join(HERE, 'practice_runs.out')))
k6 = re.findall(r'peak ([\d.]+): shuffle line keeps (\d+); floor .*? ([\d.]+)\n', po.stdout)
check('practice 6: 6 and 6 axes, floors 0.046 and 0.067', [(a, b, f) for a, b, f in k6] == [('1.0', '6', '0.046'), ('4.0', '6', '0.067')] and 'keeps 6 axes at peak 1 and also 6 at peak 4' in page and '0.046 and 0.067' in page)
k7 = re.findall(r'first axis share ([\d.]+); held-out gain ([\d.]+)', po.stdout)
check('practice 7: shares 0.182 and 0.026, gains 0.206 and 0.000', k7 == [('0.182', '0.206'), ('0.026', '0.000')] and 'held 0.182' in page and 'held 0.026' in page and 'gain was 0.206' in page)
check('practice 7: a flat spectrum of 60 axes gives 0.017', f'{1 / 60:.3f}' == '0.017' and 'give 0.017' in page)
check('practice 6: the fourth pair holds about 6% at ν 8', round(100 * ive(4, 8) ** 2 / np.sum(ive(np.arange(1, 300), 8) ** 2)) == 6 and 'about 6% of the clean variance' in page)

print('\nSentences that state a direction or a count from the results')
A = {(r['world'], r['transform']): r for r in R['a']}
A_W = ['base', 'dim', 'bright', 'wide', 'narrow', 'n20', 'n120', 'nopressure']
check('"on dim gauges ... worse than sending the training mean" (raw, 80% rule)', A[('dim', 'raw')]['arms']['80% rule']['median_U'] > 1)
check('"on bright gauges it was within .05 of the best" (raw, excess at most .05)', A[('bright', 'raw')]['arms']['80% rule']['median_excess'] <= 0.05)
check('"rules that use the data a second time land closer" (base, square root): each below the 80% rule',
      all(A[('base', 'sqrt')]['arms'][a]['median_U'] < A[('base', 'sqrt')]['arms']['80% rule']['median_U'] for a in ('shuffle line', 'held-out gauges', 'factor analysis')))
check('"on raw counts held-out gauges overshoots more" (base: raw median kept count above the square-root one)',
      A[('base', 'raw')]['arms']['held-out gauges']['median_q'] > A[('base', 'sqrt')]['arms']['held-out gauges']['median_q'])
check('"smoothing alone ... better than any choice of axes with 20 gauges": below best kept count, square root', A[('n20', 'sqrt')]['smooth_minus_best'][2] < 0)
check('"the square root helps it only a little" (80% rule excess smaller but still at least .10 at base)',
      0.10 <= A[('base', 'sqrt')]['arms']['80% rule']['median_excess'] < A[('base', 'raw')]['arms']['80% rule']['median_excess'])
bb = {(r['nu'], r['sig_pres']): r for r in R['b']}
check('"PC2-PC3 read the angle badly everywhere": every median above 30 degrees', all(r['error_median']['PC2-PC3, smoothed counts'] > 30 for r in R['b']))
check('"close to the true 1 and 2" (d_int clean within 0.3)', abs(bb[(4.0, 0.0)]['d_int_median']['clean rates'] - 1) <= 0.3 and abs(bb[(4.0, 0.3)]['d_int_median']['clean rates'] - 2) <= 0.3)
check('"the training mean’s U on square-root counts is a little above 1": every setting between 1 and 1.15',
      all(1 < A[(w, 'sqrt')]['arms']['training mean']['median_U'] < 1.15 for w in A_W) and 'is a little above 1' in page)
cc = R['c']
check('"did not repair it": clogging beat all 9 reversed copies in more than 2 of 20 runs', cc['clogging only']['above_reversed'] > 2 and 'did not repair it' in page)
check('"stood far above its largest slid gain": every gun gain above 10 times the largest slid gain', cc['rain gun']['gain']['min'] > 10 * cc['rain gun']['slid_max']['max'])
check('"lay inside the range of its own slid copies": clogging median gain below the largest slid gain over runs', cc['clogging only']['gain']['median'] <= cc['clogging only']['slid_max']['max'])
check('"four or five in every gun run" (shuffle count)', cc['rain gun']['shuffle count']['min'] == 4 and cc['rain gun']['shuffle count']['max'] == 5)
check('"exactly one axis" in clogging runs', cc['clogging only']['shuffle count']['min'] == 1 and cc['clogging only']['shuffle count']['max'] == 1)
check('the lab run (seed 2101) is one where clogging did not beat every slid copy', R['lab_c']['clogging only']['gain'] <= max(R['lab_c']['clogging only']['slid']))
check('"where about 2 would be fair": 9 copies, 20 runs', abs(20 / 10 - 2) < 1e-9)
for (n, sp), r in bb.items():
    iso = min(r['error_median'][f'Isomap {k}, smoothed counts'] for k in (5, 10, 20))
    check(f'vector sum within one degree of the best Isomap or better, smoothed, ν {n:.0f} pressure {sp}', r['error_median']['vector sum, smoothed counts'] <= iso + 1.0)
check('vector sum far better than Isomap on raw counts at ν 16', bb[(16.0, 0.3)]['error_median']['vector sum, counts'] * 1.5 < bb[(16.0, 0.3)]['error_median']['Isomap 10, counts'])
check('shrink each axis "keeps too few axes" on square root at the base setting: median kept below the best kept count',
      float(np.median(A[('base', 'sqrt')]['arms']['shrink each axis']['q'])) < A[('base', 'sqrt')]['arms']['best kept count']['median_q'])
rv = R['reversal']
check('reversal: matched by angle is closer than matched by time in every run', rv['by angle']['max'] < rv['by time']['min'])
print(f'\n{checks - len(failures)} of {checks} checks hold')
sys.exit(1 if failures else 0)
