"""Check every number the lesson prints against the runs and formulas that produced it.

Runs on a plain Windows console, writes nothing into the repository (judge.py writes its summary
to a temporary folder, which is compared with the shipped data module) and needs no scratchpad.

    python -B check_claims.py            exit code 0 if every claim holds
    python -B check_claims.py --break    the same checks on a data module with ONE digit changed:
                                         must end with exit code 1

Most numbers on the page are read from the data module by the page itself; this file checks that
the module is exactly what the runs give, and checks every number and every comparison the page
states in words or types by hand against its unrounded value.
"""
import io, json, math, os, re, subprocess, sys, tempfile

import numpy as np
from scipy.stats import norm

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'psychophysics')
PAGE = os.path.join(ROOT, 'src', 'learn', 'data', 'topics', 'psychophysics.jsx')
RESULTS = os.path.join(ROOT, 'src', 'learn', 'data', 'psychophysics-results.js')
LABS = os.path.join(ROOT, 'src', 'learn', 'components', 'lesson-labs', 'psychophysics-reading-flow')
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
                          env={**os.environ, 'OMP_NUM_THREADS': '1', 'PYTHONIOENCODING': 'utf-8'})


page = read(PAGE)
shipped = read(RESULTS)
if BREAK:
    m = re.search(r'("share": 0\.\d{3})(\d)', shipped)
    shipped = shipped[:m.start(2)] + str((int(m.group(2)) + 1) % 10) + shipped[m.end(2):]
    print('--break: one digit of the data module was changed in memory; the run must fail\n')
R = json.loads(shipped[shipped.index('{'):shipped.rindex(';')])

print('The runs are complete and the data module is what they give')
check('ten seeds of experiment A on disk', all(os.path.exists(os.path.join(CODE, 'runs', f'a_{s}.json')) for s in range(1400, 1410)))
check('eight blocks of experiment B on disk', all(os.path.exists(os.path.join(CODE, 'runs', f'b_{s}_{b}.json')) for s in range(1410, 1414) for b in (160, 640)))
with tempfile.TemporaryDirectory() as tmp:
    out = run(['judge.py', '--json', os.path.join(tmp, 's.json')])
    fresh = json.load(open(os.path.join(tmp, 's.json'), encoding='utf-8'))
check('judge.py runs', out.returncode == 0, out.stderr[-300:])
check('the data module equals judge.py on the runs, every digit', json.dumps(fresh, sort_keys=True) == json.dumps(R, sort_keys=True))
check('judge.stdout.txt is exactly what judge.py prints', out.stdout == read(os.path.join(CODE, 'judge.stdout.txt')))
check('every success line holds in the module, as the page says', all(l['pass'] for l in R['lines']) and len(R['lines']) == 13)

print('\nThe scratch program and its printed output')
out = run(['one_taster.py'])
check('one_taster.py runs', out.returncode == 0, out.stderr[-300:])
check('one_taster.stdout.txt is exactly what it prints', out.stdout == read(os.path.join(CODE, 'one_taster.stdout.txt')))
check('the page prints that output unchanged', out.stdout.strip() in page)
est = float(re.search(r'after the first four: ([\d.]+) g/L', out.stdout).group(1))
check('the page’s 0.965 is the staircase estimate of that output', abs(est - 0.965) < 1e-9 and '0.965 / x707' in page)

print('\nHand-typed numbers and words on the page')
a = {(r['sig'], r['p_lapse'], r['spoons'], r['condition'][:2]): r for r in R['a']}
sh = lambda cond, arm, sig=1.0, sp=400, lp=0.0: a[(sig, lp, sp, cond)]['arms'][arm]['share']
b = {(r['spoons'], r['method']): r for r in R['b']}
# standard error of d' at the first week, 6.11
h, f = 0.5, norm.sf(1.0)
se = lambda n: math.sqrt(h * (1 - h) / (n * norm.pdf(norm.ppf(h)) ** 2) + f * (1 - f) / (n * norm.pdf(norm.ppf(f)) ** 2))
check('“0.278 at 50 + 50 spoons and 0.139 at 200 + 200”', round(se(50), 3) == 0.278 and round(se(200), 3) == 0.139, (se(50), se(200)))
h2 = norm.sf(-0.5)
se2 = lambda n: math.sqrt(h2 * (1 - h2) / (n * norm.pdf(norm.ppf(h2)) ** 2) + f * (1 - f) / (n * norm.pdf(norm.ppf(f)) ** 2))
check('“0.283 and 0.141” for C2’s second week (.691, .159)', round(h2, 3) == 0.691 and round(se2(50), 3) == 0.283 and round(se2(200), 3) == 0.141)
check('“about 1.3 … about 2.5” with each week’s own error', round(0.5 / math.hypot(se(50), se2(50)), 1) == 1.3 and round(0.5 / math.hypot(se(200), se2(200)), 1) == 2.5)
check('the page’s C2 sentence: yes share and guess-corrected share above every other measure in C2', min(sh('C2', 'yes share'), sh('C2', 'guess-corrected yes share')) > max(v['share'] for k, v in a[(1.0, 0.0, 400, 'C2')]['arms'].items() if k not in ('yes share', 'guess-corrected yes share')))
check('no bare p = 0.5^(1/n) and no word “review” on the page', 'p = 0.5' not in page and 'review' not in page.lower())
check('“70.7% correct is d′ = √2·z(0.707) = 0.771”', round(math.sqrt(2) * norm.ppf(0.5 ** 0.5), 3) == 0.771 and round(100 * 0.5 ** 0.5, 1) == 70.7 and round(100 * 0.5 ** (1 / 3), 1) == 79.4)
check('“slope 1/σ_sig … 0.8 when the salted spread is 1.25 wide”', 1 / 1.25 == 0.8)
check('median fitted slopes print as 1.00 and 0.80', f"{a[(1.0, 0.0, 400, 'C0')]['fitted_slope']:.2f}" == '1.00' and f"{a[(1.25, 0.0, 400, 'C0')]['fitted_slope']:.2f}" == '0.80')
check('“more than twice what a fair test allows”: percent correct and hits minus false alarms in C1 above .10',
      min(sh('C1', 'percent correct'), sh('C1', 'hits minus false alarms')) > 0.10)
for arm in ("d'", 'two spoons, same spoons'):
    vals = [sh(c, arm) for c in ('C0', 'C1', 'C4')]
    check(f'“{arm} claims about .05 in C0, C1 and C4” (within .04 to .06)', all(0.04 <= v <= 0.06 for v in vals), vals)
    check(f'“{arm} catches C2 and C3 most of the time” (above .5)', min(sh('C2', arm), sh('C3', arm)) > 0.5)
check('“a lapse share of 0.04 lowered how often a real change was found” (every arm, C2, 400 spoons)',
      all(sh('C2', k, lp=0.04) < sh('C2', k) for k in R['a'][0]['arms']))
check('“the counted rating area leaked … when she grew readier; the fitted area when she grew more cautious”',
      sh('C1', 'counted rating area') > 0.06 >= sh('C1', 'fitted rating area') and sh('C4', 'fitted rating area') > 0.07 > 0.05 > sh('C4', 'counted rating area'))
check('“of the measures that resist willingness, ratings found a real change most often at equal spoons”',
      sh('C2', 'counted rating area') > max(sh('C2', "d'"), sh('C2', 'two spoons, same spoons'), sh('C2', 'fitted rating area')))
check('“the two-spoon choice at an equal count of answers” finds it more often than the ratings',
      sh('C2', 'two spoons, same answers') > sh('C2', 'counted rating area'))
check('the yes share and guess-corrected share in C2 are higher still (why “of the measures that resist” is needed)',
      sh('C2', 'yes share') > sh('C2', 'counted rating area'))
y640, y160 = b[(640, '1-up-1-down (yes/no)')], b[(160, '1-up-1-down (yes/no)')]
theory = 100 * ((0.5 ** (1 / 1.5)) - 1)
check('“close to the −37.0% of the formula” (within 3 points at both budgets)', round(theory, 1) == -37.0 and all(abs(r['leak_pct'] - theory) < 3 for r in (y160, y640)))
check('“moves by more than a third”: the yes/no leak at 640 spoons beyond −33.3%', y640['leak_pct'] < -100 / 3)
check('“the tightest of all”: smallest half-width at 640 spoons', y640['halfwidth_pct'] == min(r['halfwidth_pct'] for r in R['b'] if r['spoons'] == 640))
lim = b[(640, 'limits, rising (yes/no)')]['mean'] / y640['mean'], b[(160, 'limits, rising (yes/no)')]['mean'] / y160['mean']
check('“adding salt until her first salty ended at about half that level” (0.45 to 0.55 of the 50% level)', all(0.45 < v < 0.55 for v in lim), lim)
gA = (1.0 + norm.ppf((1 + norm.sf(1.0)) / 2)) ** (1 / 1.5)
gB = (0.5 + norm.ppf((1 + norm.sf(0.5)) / 2)) ** (1 / 1.5)
check('“halves the move without removing it” (guess-corrected drop between 40% and 60% of the yes/no drop)', 0.4 < (1 - gB / gA) / (1 - 0.5 ** (1 / 1.5)) < 0.6)
check('the page’s target for the guess-corrected fit equals world.py’s', abs(b[(640, 'levels, guess-corrected fit (yes/no)')]['target'] - gA) < 1e-12)
x707 = (math.sqrt(2) * norm.ppf(0.5 ** 0.5)) ** (1 / 1.5)
check('“inside the ±…% within which the central 68% … fell even at twice as many spoons”',
      abs(100 * (0.965 / x707 - 1)) < b[(160, '1-up-2-down (two spoons)')]['halfwidth_pct'])
check('the final runs’ processor time printed in minutes is about 20', round((R['a_seconds'] + R['b_seconds']) / 60) == 20)

two = max(abs(r['leak_pct']) for r in R['b'] if 'two spoons' in r['method'])
check('“the two-spoon thresholds moved by at most X%”: the page rounds X up, so it holds unrounded', 'twoBound = upTo1(maxTwoLeak)' in page and math.ceil(two * 10 - 1e-9) / 10 >= two)
c0 = [r['arms'][k]['share'] for r in R['a'] if r['condition'].startswith('C0') for k in r['arms']]
check('“in C0 every measure claimed between …”: printed bounds rounded outwards', 'accDown(Math.min(...c0Shares))' in page and math.floor(min(c0) * 1000 + 1e-9) / 1000 <= min(c0) and math.ceil(max(c0) * 1000 - 1e-9) / 1000 >= max(c0))
mv = max(abs(sh('C1', k, lp=0.04) - sh('C1', k)) for k in R['a'][0]['arms'])
check('“moved no false claim in C1 by more than …”: bound rounded up', 'accUp(lapseMove)' in page and math.ceil(mv * 1000 - 1e-9) / 1000 >= mv)

print('\nPractice solutions (each computed here)')
z = norm.ppf
dP, cP = z(51 / 60) - z(24 / 60), -(z(51 / 60) + z(24 / 60)) / 2
dQ, cQ = z(39 / 60) - z(12 / 60), -(z(39 / 60) + z(12 / 60)) / 2
check('practice 1: d′ 1.29 and 1.23, c −0.39 and +0.23, percent correct .725 for both',
      (round(dP, 2), round(dQ, 2), round(cP, 2), round(cQ, 2)) == (1.29, 1.23, -0.39, 0.23) and (51 + 36) / 120 == (39 + 48) / 120 == 0.725)
check('practice 1: difference 0.06 inside a standard error of about 0.25 at 60 + 60',
      round(dP - dQ, 2) == 0.06 and 0.22 < math.sqrt(0.85 * 0.15 / (60 * norm.pdf(z(0.85)) ** 2) + 0.4 * 0.6 / (60 * norm.pdf(z(0.4)) ** 2)) < 0.30)
check('practice 2: 3.68 (1/(2n)) and 3.62 (log-linear)', round(z(1 - 1 / 80) - z(3 / 40), 2) == 3.68 and round(z(40.5 / 41) - z(3.5 / 41), 2) == 3.62)
p4 = 0.5 ** 0.25
check('practice 3: 84.1%, z 0.998, d′ 1.412, 1.258 g/L', (round(100 * p4, 1), round(z(p4), 3), round(math.sqrt(2) * z(p4), 3), round((math.sqrt(2) * z(p4)) ** (1 / 1.5), 3)) == (84.1, 0.998, 1.412, 1.258))
hh = norm.cdf(0.75)
check('practice 4: 0.773, 0.301, 3.87/n, n about 97', round(hh, 3) == 0.773 and round(norm.pdf(0.75), 3) == 0.301 and round(2 * hh * (1 - hh) / norm.pdf(0.75) ** 2, 2) == 3.87 and round(3.865 / 0.04) == 97)
fx, fy = z(np.array([0.5, 0.23, 0.07])), z(np.array([0.84, 0.62, 0.31]))
sl, ic = np.polyfit(fx, fy, 1)
check('practice 5: slope 1.010, intercept 1.013, points as printed', (round(sl, 3), round(ic, 3)) == (1.010, 1.013) and [round(v, 3) for v in fx] == [0.0, -0.739, -1.476] and [round(v, 3) for v in fy] == [0.994, 0.305, -0.496])

print('\nPractice answers do not stand elsewhere on the page')
body = page[:page.index('data-lesson-ending="practice"')]
for token in ['0.725', '1.29', '1.23', '3.68', '3.62', '84.1', '1.412', '1.258', '3.87', ' 97', '1.010', '1.013', '0.994', '40 µA', '55 µA']:
    check(f'“{token}” is not in the body before the practice', token not in body)
labs_text = ''.join(read(os.path.join(LABS, n)) for n in os.listdir(LABS))
for token in ['84.1', '1.258', '3.68', '1.010']:
    check(f'“{token}” is in no drawing or lab', token not in labs_text)

print('\nSources named at the claim (full pass, 29 Dec 2026)')
check('the lapse claim cites Prins 2012 itself, not his research page', 'as quoted by Prins' not in page and 'Src id="prins">Prins 2012' in page)
check('Hautus 1995 and Stanislaw & Todorov 1999 stay named as unread', 'Hautus (1995)' in page and 'Stanislaw and Todorov (1999)' in page)
check('no bare [source] tag outside the legend', page.count('[source]') == 1)
print('\nThe labs compute what the page and the runs say')
node = subprocess.run(['node', os.path.join(HERE, 'check_lab.mjs')], capture_output=True, text=True, encoding='utf-8', cwd=ROOT)
print(node.stdout.rstrip())
check('check_lab.mjs passes', node.returncode == 0, node.stderr[-400:])

print(f'\n{checks - len(failures)} of {checks} checks hold')
sys.exit(1 if failures else 0)
