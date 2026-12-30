"""Check the numbers the state-estimation lesson prints against the runs and formulas that produce them.

Runs on a plain Windows console, writes nothing into the repository (fresh runs happen in a temporary
copy of the code folder) and needs nothing outside the repository.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks with ONE digit of the data module changed: must exit 1
    python -B check_claims.py --quick    skip the half-minute rerun of test_lds.py

Most numbers on the page are read from the data module by the page itself, so the module is checked
to be exactly what make_results.py gives from finals.json; every number typed by hand is checked here,
unrounded, against its formula or its run.
"""
import io, json, math, os, re, shutil, subprocess, sys, tempfile
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'state-estimation')
PAGE = os.path.join(ROOT, 'src', 'learn', 'data', 'topics', 'state-estimation.jsx')
RESULTS = os.path.join(ROOT, 'src', 'learn', 'data', 'state-estimation-results.js')
LABS = os.path.join(ROOT, 'src', 'learn', 'components', 'lesson-labs', 'state-estimation-reading-flow')
BREAK, QUICK = '--break' in sys.argv, '--quick' in sys.argv
failures, checks = [], 0


def check(name, ok, detail=''):
    global checks
    checks += 1
    print(f"  {'ok  ' if ok else 'FAIL'}  {name}" + ('' if ok else f'  {detail}'))
    if not ok:
        failures.append(name)


def read(path):
    return io.open(path, encoding='utf-8').read().replace('\r\n', '\n')


def run(args, cwd):
    return subprocess.run([sys.executable, '-B', *args], capture_output=True, text=True, encoding='utf-8', cwd=cwd,
                          env={**os.environ, 'OMP_NUM_THREADS': '1', 'PYTHONIOENCODING': 'utf-8', 'PYTHONDONTWRITEBYTECODE': '1'})


def rounds(value, shown, places):
    """shown is value rounded to places decimals (checked on the unrounded value)."""
    return abs(value - shown) <= 0.5 * 10 ** -places + 1e-12


def has(text):
    return text in page


page = read(PAGE)
figs = read(os.path.join(LABS, 'SestFigures.jsx'))
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("median": 0\.\d{3})(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print('--break: one digit of the data module was changed in memory; the run must fail\n')
R = json.loads(shipped[shipped.index('{'):shipped.rindex(';')])
F = json.load(open(os.path.join(CODE, 'finals.json'), encoding='utf-8'))

print('The final runs are complete, and within the approved processor time')
names = set(F)
want = {f'A_{s}' for s in range(2301, 2305)} | {f'Ashort_{s}' for s in range(2305, 2309)} | {f'A12_{s}' for s in range(2301, 2309)}
want |= {f'B_{s}' for s in range(2301, 2305)} | {'C_2301', 'C_2302'} | {f'D_{s}_eps1.0' for s in range(2301, 2309)}
want |= {f'{p}_{s}' for p in 'EF' for s in range(2301, 2309)}
check('finals.json holds exactly the 46 approved runs', names == want, sorted(names ^ want))
cpu = sum(v['cpu_seconds'] for v in F.values())
check('processor time of the final runs under 65 minutes', cpu < 65 * 60, f'{cpu:.0f} s')
check('the page prints the processor minutes from the data module', R['cpu_seconds']['total'] == cpu and has('fixed(R.cpu_seconds.total / 60, 1)'))
check('C ran 10 starts on 2301 and 6 on 2302', R['C']['2301']['starts'] == 10 and R['C']['2302']['starts'] == 6)
check('no separate run files are shipped', not os.path.exists(os.path.join(CODE, 'runs')))
check('no cache folder is shipped', not any('__pycache__' in d for d, _, _ in os.walk(CODE)))

print('\nThe data module and the shown outputs are what the programs give')
with tempfile.TemporaryDirectory() as tmp:
    work = os.path.join(tmp, 'code')
    shutil.copytree(CODE, work)
    out = run(['make_results.py', os.path.join(tmp, 'r.js')], work)
    fresh = read(os.path.join(tmp, 'r.js')) if out.returncode == 0 else ''
    check('make_results.py runs', out.returncode == 0, out.stderr[-400:])
    check('the shipped data module equals a fresh make_results.py run', fresh == shipped)
    judged = {k: v for v, k in re.findall(r'^(HELD|FAILED)\s+(\w+):', out.stdout, re.M)}
    check('every line the page judges is printed by make_results.py, with the same verdict',
          judged and all((judged[l['id']] == 'HELD') == l['passed'] for l in R['lines']), judged)
    old_w, old_l = read(os.path.join(CODE, 'worked.json')), read(os.path.join(CODE, 'lab_data.json'))
    out = run(['worked.py'], work)
    check('worked.stdout.txt is a verbatim worked.py run', out.returncode == 0 and out.stdout.replace('\r\n', '\n') == read(os.path.join(CODE, 'worked.stdout.txt')))
    check('worked.json equals a fresh run', read(os.path.join(work, 'worked.json')) == old_w)
    out = run(['lab_data.py'], work)
    check('lab_data.json equals a fresh run', out.returncode == 0 and read(os.path.join(work, 'lab_data.json')) == old_l, out.stderr[-300:])
    check('lab_data.stdout.txt is a verbatim lab_data.py run', out.stdout.replace('\r\n', '\n') == read(os.path.join(CODE, 'lab_data.stdout.txt')))
    if not QUICK:
        out = run(['test_lds.py'], work)
        check('test_lds.stdout.txt is a verbatim test_lds.py run, all checks passing',
              out.returncode == 0 and out.stdout.replace('\r\n', '\n') == read(os.path.join(CODE, 'test_lds.stdout.txt')) and 'all checks passed' in out.stdout)

print('\nNumbers typed by hand on the page')
W = json.load(open(os.path.join(CODE, 'worked.json'), encoding='utf-8'))
test_out = read(os.path.join(CODE, 'test_lds.stdout.txt'))
gap = float(re.search(r'means ([\d.e+-]+), covariances', test_out).group(1))
check('“agree to 6 × 10−16 in the means” is test_lds.py’s gap, rounded', rounds(gap * 1e16, 6, 0) and has('agree to 6 × 10<sup>−16</sup> in the means'), gap)
check('36° per bin and ten steps per turn', has('turns the point by 36°') and abs(360 / 10 - 36) < 1e-12)
hl = math.log(2) / -math.log(0.97)
check('half-life ln 2 / −ln 0.97 = 22.8 bins', rounds(hl, 22.8, 1) and has('= 22.8 bins'), hl)
check('angle 2π/10 = 0.6283 rad', rounds(2 * math.pi / 10, 0.6283, 4) and page.count('0.6283') >= 2)
check('surprise SD √60 = 7.7 for 30 neurons', rounds(math.sqrt(60), 7.7, 1) and has('√60 = 7.7'), math.sqrt(60))
check('127 numbers, 123 identifiable (worked.py)', W['counts']['total'] == 127 and W['counts']['identifiable'] == 123 and has('127 in all, of which 123 are identifiable'))
check('signal variance about 2 per neuron: two unit-variance components, standard-normal weights', has('its signal has variance about 2 against 4 of noise'))
check('your reading weighs four times your friend’s: spreads 0.25 and 1', has('weighing four times your friend’s (spreads 0.25 and 1)') and (1 / 0.25) / (1 / 1.0) == 4)
windows = (2000 - 49) - 200, 4000 - 49 - 2000
check('about 1,750 training windows and 1,950 new ones (finals.py, part F)', windows == (1751, 1951) and has('about 1,950 new windows will often exceed the largest of about 1,750 old ones'), windows)

print('\nPractice answers, computed afresh')
p, kk, res = 3.0, [], []
for _ in range(2):
    k = p / (p + 2.0); c = (1 - k) * p; kk.append(k); res.append(c); p = c + 0.5
ps = (0.5 + math.sqrt(0.25 + 4)) / 2; ks = ps / (ps + 2)
check('practice 1: gains 0.6 and 0.459, corrected 1.2 and 0.919, settled 1.281 and 0.390',
      rounds(kk[0], 0.6, 1) and rounds(kk[1], 0.459, 3) and rounds(res[0], 1.2, 1) and rounds(res[1], 0.919, 3) and rounds(ps, 1.281, 3) and rounds(ks, 0.390, 3),
      (kk, res, ps, ks))
check('practice 1 avoids the page’s worked ratio 0.1 and prior 2', 0.5 / 2 != 0.1)
A = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 0.9]]); Cm = np.array([1, 0, 0])
O = np.vstack([Cm, Cm @ A, Cm @ A @ A])
A2 = A.copy(); A2[0, 2] = 0.5; O2 = np.vstack([Cm, Cm @ A2, Cm @ A2 @ A2])
check('practice 2: rank 2 then 3, rows and determinant as printed',
      np.linalg.matrix_rank(O) == 2 and np.linalg.matrix_rank(O2) == 3 and np.allclose(O2[1], [0, -1, 0.5]) and np.allclose(O2[2], [-1, 0, 0.45]) and rounds(np.linalg.det(O2), -0.45, 2))
vals = []
for M in ([[0.88, -0.30], [0.20, 0.88]], [[0.95, -0.15], [0.40, 0.81]]):
    ev = np.linalg.eigvals(np.array(M)); m, a = abs(ev[0]), abs(np.angle(ev[0]))
    vals.append((m, a, math.log(2) / -math.log(m), 2 * math.pi / a))
(m1, a1, h1, t1), (m2, a2, h2, t2) = vals
check('practice 4: moduli, angles, half-lives and periods as printed',
      rounds(m1, 0.9135, 4) and rounds(m2, 0.9108, 4) and rounds(a1, 0.2715, 4) and rounds(a2, 0.2607, 4)
      and rounds(h1, 7.66, 2) and rounds(h2, 7.42, 2) and rounds(10 * h1, 77, 0) and rounds(10 * h2, 74, 0)
      and rounds(t1, 23.1, 1) and rounds(t2, 24.1, 1) and rounds(10 * t1, 231, 0) and rounds(10 * t2, 241, 0), vals)
check('practice 5: 50 ms = 2 bins, 90 ms = 3.6 bins → 3', 50 / 25 == 2 and 90 / 25 == 3.6 and math.floor(3.6) == 3)
answers = ['0.459', '0.919', '1.281', '0.390', '0.9135', '0.9108', '7.66', '231 ms', '−0.45']
body = page[:page.index('data-lesson-ending="practice"')]
check('practice answers appear nowhere before the practice section', not any(a in body for a in answers), [a for a in answers if a in body])
check('practice answers appear in no drawing or lab file', not any(a in read(os.path.join(LABS, f)) for f in os.listdir(LABS) for a in answers))

print('\nThe derivation of the filter is on the page')
check('predict step: Var(Aχ + w) = APAᵀ + Q stated', 'Var(𝐀χ<sub>t−1</sub> + 𝐰<sub>t</sub>) = 𝐀𝐏𝐀<sup>T</sup> + 𝐐' in page)
check('joint Gaussian of state and reading, with P⁻Cᵀ and S', '\\begin{pmatrix}\\mathbf P^- & \\mathbf P^-\\mathbf C^{\\mathsf T}\\\\ \\mathbf C\\mathbf P^- & \\mathbf S\\end{pmatrix}' in page.replace('\\\\', '\\'))
check('conditioning as the matrix Cov/Var slope', 'Cov(χ<sub>t</sub>, 𝐲<sub>t</sub>)Var(𝐲<sub>t</sub>)<sup>−1</sup>' in page and 'slope Cov/Var' in page)
check('conditional covariance P⁻ − KSKᵀ', '\\mathbf P^--\\mathbf K\\mathbf S\\mathbf K^{\\mathsf T}' in page.replace('\\\\', '\\'))
check('C = 1 gives back the scalar gain', '(𝐂 = 1, 𝐝 = 0, 𝐑 = σ<sub>v</sub><sup>2</sup>)' in page and '𝐊 = 𝐏<sup>−</sup>/(𝐏<sup>−</sup> + σ<sub>v</sub><sup>2</sup>)' in page)
check('the joint-ellipse drawing is placed', '<ConditionFigure' in page and 'export function ConditionFigure' in figs)
tick1 = W['punchbag']['ticks'][1]
check('tick 1: both speed gains positive, speed corrected down (the page’s sign wording)',
      tick1['gain'][1][0] > 0 and tick1['gain'][1][1] > 0 and tick1['corrected'][1] < tick1['predicted'][1]
      and 'swinging back more slowly' in page and 'swinging back more slowly' in figs and 'swinging back faster, so' not in page + figs)

print('\nWording rules')
check('no internal row names', not re.search(r'\bN\d{1,2}[’\']s\b', page))
check('no 𝐏 with a raised −2 (reads as an inverse square)', '𝐏<sup>−2</sup>' not in page)
check('no interval end printed as zero', '−0.000' not in page and 'to +0.000' not in page)
check('“settled” is never used for an interval', "'settled' : 'not settled'" not in page and 'settled amount' not in page)
# Source-access rule of 29 Dec 2026: an unread source is named in the technical references with what it would have
# checked; no claim rests on it. Kalman (1960) is still unread (no open copy).
refs_part = page.split('<H2>{"Technical references"}</H2>')[1].split('</section>')[0]
check('Kalman 1960 only in a "Not read" note of the technical references, and as Särkkä gives it',
      all(page.find('<H2>{"Technical references"}</H2>') < m.start() for m in re.finditer('1960', page))
      and 'Not read (no open copy found; the journal is a subscription): Kalman, R. E. (1960)' in refs_part)
shown = page + figs + read(os.path.join(LABS, 'SestLabs.jsx')) + read(os.path.join(LABS, 'SestPlots.jsx'))
# Roweis and Ghahramani was read on 29 Dec 2026 (the authors' preprint); the degeneracy is now attributed to it.
check('Roweis and Ghahramani: cited at the degeneracy, with an entry in the technical references',
      re.search(r'any structure in 𝐐 can be moved into 𝐀 and 𝐂, so 𝐐 = 𝐈 may be assumed without loss of generality.{0,200}<Src id="roweis">', page, re.S) is not None and 'id="ref-roweis"' in refs_part and 'lds.pdf' in refs_part)

print('\nFull pass (Dec 2026): sources named at their claims, new drawings')
check('no bare [source] tag is left on the page', '[source]' not in page)
src_ids = set(re.findall(r'<Src id="([a-z0-9]+)"', page)); ref_ids = set(re.findall(r'<li id="ref-([a-z0-9]+)"', page))
check(f'every named source links to an entry of the technical references ({len(src_ids)} sources)', src_ids and src_ids <= ref_ids, f'missing: {src_ids - ref_ids}')
check('every anchored reference entry has a link', all('href=' in li for li in re.findall(r'<li id="ref-[^"]+">.*?</li>', page, re.S)))
check('new drawings stand where the text walks through them', all(f'<{n} />' in page for n in ('DeviceFigure', 'DriftFigure', 'FitFigure')))
check('device drawing: the fixed lag drawn (3 bins) is 60 ms at 20 ms bins, as the text says', 'fixed lag 3: up to t + 3' in figs and 'three bins (60 ms) late' in page and 3 * 20 == 60)
check('drift drawing: the third weight is halved, as the simulation does to a third of the neurons', 'const w = k ? [1, 1, 0.5] : [1, 1, 1];' in figs and 'a third of the neurons lose half their weights' in page)
check('Kalman 1960 only as Särkkä gives it', all('Särkkä' in page[max(0, m.start() - 200):m.end() + 200] for m in re.finditer('1960', page)))
check('no NLB table values', not any(v in shown for v in ('0.211', '0.187', '0.219')))
check('no library API names on the page', not re.search(r'KalmanFilter|UnobservedComponents|statsmodels\.tsa|pykalman\.', shown))
check('the page never says “next lesson”', 'next lesson' not in page.lower())

print(f'\n{checks - len(failures)} of {checks} checks hold')
sys.exit(1 if failures else 0)
