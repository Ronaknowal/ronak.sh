"""Decision Theory revision 3: recompute stated numbers and scan for practice-answer leaks.

Run from the repository root:  python -B docs/teaching/math-foundations-reading-flow/decision-theory-risk-cost-sensitive-decisions/numbers-r3.py

Part 1 recomputes every number the lesson states in prose, captions and practice
solutions with exact fractions, and confirms the stated text occurs in the source.
Part 2 searches the teaching body (everything before the practice section), the
drawing and lab sources, the models and every programme's code and printed
result for each practice's answers and distinctive setup phrases.
"""
from fractions import Fraction as F
from itertools import combinations, product
import json
import math
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/decision-theory-risk-cost-sensitive-decisions.jsx'
SOURCES = [ROOT / 'src/learn/components/lesson-labs/DecisionTheoryDrawings.jsx',
           ROOT / 'src/learn/components/lesson-labs/DecisionTheoryLabs.jsx',
           ROOT / 'src/learn/data/decision-theory-models.js']
text = TOPIC.read_text(encoding='utf-8')
practice_start = text.index('13. Make and defend a changed decision')
body, practice = text[:practice_start], text[practice_start:]

failures = []
checks = 0


def expect(label, value, stated, where=text):
    """value: computed number; stated: exact text that must appear in the lesson."""
    global checks
    checks += 1
    if stated not in where:
        failures.append(f'{label}: stated text "{stated}" not found')
    return value


def close(label, a, b, tol=1e-9):
    global checks
    checks += 1
    if abs(float(a) - float(b)) > tol:
        failures.append(f'{label}: computed {float(a)} != {float(b)}')


def dec(x, places):
    return f'{float(x):.{places}f}'.rstrip('0').rstrip('.').lstrip('0') if float(x) < 1 else f'{float(x):.{places}f}'


# ---------- Part 1: body numbers ----------
release = lambda p, damage=80: damage * p
close('6.4', release(F(8, 100)), F(64, 10)); expect('6.4', 0, '<strong>6.4</strong>')
close('quarantine 10', F(92, 100) * 10 + F(8, 100) * 10, 10)
close('20% release', release(F(2, 10)), 16); expect('16', 0, 'release would cost .2 × 80 = 16')
close('threshold 1/8', F(10, 80), F(1, 8)); expect('1/8', 0, 'p = 1/8 = .125')
close('Elkan form', F(10 - 0, (10 - 0) + (80 - 10)), F(1, 8))
close('wrong shortcut 1/9', F(10, 90), F(1, 9)); expect('1/9', 0, '10/90 = 1/9')
# section 3 signal experiment
low, high = F(7, 10), F(3, 10)
close('row mass low', low * F(2, 10), F(14, 100)); close('row mass high', high * F(2, 10), F(6, 100))
expect('row areas', 0, '.7 × .2 = .14 and .3 × .2 = .06')
px1 = low * F(2, 10) + high * F(8, 10)
close('P(X=1)', px1, F(38, 100)); close('posterior 12/19', high * F(8, 10) / px1, F(12, 19))
expect('12/19', 0, '.24/.38 = 12/19')
for rule, (rl, rh) in {'always low': (0, 1), 'always high': (1, 0), 'follow': (F(2, 10), F(2, 10)), 'invert': (F(8, 10), F(8, 10))}.items():
    bayes = low * rl + high * rh
    expect(f'table {rule}', bayes, {'always low': "'.3'", 'always high': "'.7'", 'follow': "'.2'", 'invert': "'.8'"}[rule])
# least-favourable prior: min(pi, 1-pi, .2) == .2 on [.2, .8]
for pi in [F(k, 20) for k in range(0, 21)]:
    best = min(pi * 1, (1 - pi) * 1, F(2, 10), F(8, 10))  # always low risk = pi, always high = 1-pi
    if F(2, 10) <= pi <= F(8, 10):
        close(f'least favourable {pi}', best, F(2, 10))
expect('lf range', 0, 'min(π, 1 − π, .2), which equals .2 for every π from .2 to .8')
# section 4 newsvendor
demand = {0: F(2, 10), 2: F(5, 10), 10: F(3, 10)}
cost = lambda q, cu=4, co=1: sum(m * (cu * max(s - q, 0) + co * max(q - s, 0)) for s, m in demand.items())
close('mean 4', sum(s * m for s, m in demand.items()), 4)
close('order 2', cost(2), 10); close('order 4', cost(4), 9); close('order 10', cost(10), 6)
expect('order costs', 0, '.3 × 8 × 4 + .2 × 2 × 1 = 9.6 + .4 = <strong>10</strong>')
close('tau', F(4, 5), F(8, 10))
close('plug-in E[phi^2]', F(1, 3), F(1, 3)); close('plug-in 30/3', 30 * F(1, 3), 10); close('plug-in 7.5', 30 * F(1, 4), F(75, 10))
# section 5 fallback
close('fallback low', F(6, 10) / 8, F(75, 1000)); close('fallback high', 1 - F(6, 10) / 2, F(7, 10))
close('crossing 1.6', 8 * F(2, 10), F(16, 10))  # 8p = 2(1-p) at p = .2
expect('fallback text', 0, 'that is p = .075')
# Chow
post = [F(5, 10), F(3, 10), F(2, 10)]
close('chow predict', 1 - max(post), F(5, 10)); expect('chow', 0, 'below 1 − .4 = .6, so rejecting (.4) beats predicting (.5)')
# capacity
probs = [F(2, 100), F(6, 100), F(10, 100), F(20, 100), F(35, 100), F(60, 100)]
savings = [80 * p - 10 for p in probs]
expect('savings', 0, 'The savings are −8.4, −5.2, −2, 6, 18 and 38')
def allocation_loss(ps, slots):
    sav = sorted(((80 * p - 10, i) for i, p in enumerate(ps)), key=lambda t: (-t[0], t[1]))
    chosen = {i for s, i in sav[:slots] if s > 0}
    return sum(10 if i in chosen else 80 * p for i, p in enumerate(ps))
close('two slots', allocation_loss(probs, 2), F(504, 10)); close('three slots', allocation_loss(probs, 3), F(444, 10))
expect('50.4', 0, '<strong>50.4</strong>'); expect('44.4', 0, 'the total falls to 44.4')
# knapsack 5 vs 7
expect('knapsack', 0, 'items need 3, 2 and 2 units of a capacity of 4, with savings 5, 3.5 and 3.5')
# section 6
close('misreport', release(F(1, 10)), 8)
close('Brier truth', F(1, 10) * F(9, 10), F(9, 100)); close('Brier .2', F(1, 10) * F(9, 10) + F(1, 10) ** 2, F(10, 100))
expect('Brier', 0, 'the truthful report scores .09 and the report .2 scores .10')
close('coarse 16', release(F(2, 10)), 16); close('group 14', (release(F(1, 10)) + 20) / 2, 14)
expect('coarse', 0, 'averaging <strong>14</strong>')
close('label shift .1', F(4, 1) * F(1, 9) / (1 + F(4, 1) * F(1, 9)), F(4, 13)); close('label shift .02', F(4, 1) * F(2, 98) / (1 + F(4, 1) * F(2, 98)), F(4, 53))
expect('label shift', 0, 'prior .1 gives posterior 4/13, but prior .02 gives 4/53')
close('class weight 7', F(1, 1 + 7), F(1, 8))
# section 7 test tree
prior, sens, fpr = F(8, 100), F(8, 10), F(1, 10)
pos_f, pos_s = prior * sens, (1 - prior) * fpr
neg_f, neg_s = prior * (1 - sens), (1 - prior) * (1 - fpr)
close('pos mass', pos_f + pos_s, F(156, 1000)); close('post pos', pos_f / (pos_f + pos_s), F(16, 39)); close('post neg', neg_f / (neg_f + neg_s), F(4, 211))
after = (pos_f + pos_s) * 10 + 80 * neg_f
close('after 2.84', after, F(284, 100)); close('EVSI 3.56', F(64, 10) - after, F(356, 100)); close('EVPI 5.6', F(64, 10) - prior * 10, F(56, 10))
expect('EVSI', 0, '<strong>3.56</strong>'); expect('EVPI', 0, '<strong>5.6</strong>')
def evsi(pr, sens=F(8, 10), fpr=F(1, 10)):
    no = min(80 * pr, F(10))
    pf, ps = pr * sens, (1 - pr) * fpr
    nf, ns = pr * (1 - sens), (1 - pr) * (1 - fpr)
    branch = lambda f, s: min(80 * f, 10 * (f + s))
    return no - branch(pf, ps) - branch(nf, ns)
close('EVSI zero 1/57', evsi(F(1, 57)), 0); close('EVSI zero 9/23', evsi(F(9, 23)), 0); close('EVSI peak', evsi(F(1, 8)), F(49, 8))
close('EVSI .01', evsi(F(1, 100)), 0)
grid = [F(k, 2000) for k in range(1, 2000)]
close('EVSI max on grid', max(evsi(g) for g in grid), F(49, 8))
expect('EVSI shape', 0, '49/8 at the decision threshold 1/8')
# section 8
close('G1 benefit', 50 * (F(80, 100) - F(75, 100)) - 6, F(-35, 10)); close('G2 benefit', 50 * (F(30, 100) - F(5, 100)) - 6, F(65, 10))
# section 9 KL ball
def kl(q, p):
    return q * math.log(q / p) + (1 - q) * math.log((1 - q) / (1 - p))
def worst(rho, p0=0.08):
    lo, hi = p0, 0.999999
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if kl(mid, p0) <= rho else (lo, mid)
    return lo
close('ball .02', worst(0.02), 0.139445, 5e-7); close('ball .05', worst(0.05), 0.178249, 5e-7)
close('ball cost .02', 80 * worst(0.02), 11.155604, 5e-5); close('ball cost .05', 80 * worst(0.05), 14.259957, 5e-5)
def dual(rho, p0=0.08):
    # eta*rho + eta*log E[exp(L/eta)], L = 80 if faulty else 0, written stably; convex in eta.
    g = lambda eta: eta * rho + 80 + eta * math.log(p0 + (1 - p0) * math.exp(-80 / eta))
    lo, hi = 1e-3, 1e4
    for _ in range(400):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        lo, hi = (lo, b) if g(a) < g(b) else (a, hi)
    return g((lo + hi) / 2)
close('dual .02', dual(0.02), 11.155604, 5e-5); close('dual .05', dual(0.05), 14.259957, 5e-5)
expect('ball text', 0, 'about .139 for ρ = .02 nats (release then costs 11.16) and about .178 for ρ = .05 (14.26)')
# regret
expect('regret', 0, 'regrets (0, 3) and (6, 0)')
# section 10 minimax
close('lambda .4', F(4, 10), F(4, 10)); close('mix risk', 6 * F(4, 10), F(24, 10)); close('mix risk 2', 4 * (1 - F(4, 10)), F(24, 10))
close('cert A', F(6, 10) * 0 + F(4, 10) * 6, F(24, 10)); close('cert B', F(6, 10) * 4, F(24, 10)); close('cert C', F(25, 10), F(25, 10))
close('adversary 4.8', F(4, 10) * 6 + F(6, 10) * 4, F(48, 10))
# section 11
eu = (math.sqrt(50) + math.sqrt(150)) / 2
close('EU', eu, 9.659, 5e-4); close('CE', eu ** 2, 93.301, 5e-4)
close('tail mean', F(15, 100) * 10 + F(5, 100) * 100, F(65, 10)); close('CVaR .9', (F(5, 100) * 100 + F(5, 100) * 10) / F(1, 10), 55)
close('E[L|L>=10]', F(65, 10) / F(2, 10), F(325, 10))
# Allais equality: differences equal for any utility
for u0, u1, u5 in [(0, 1, 2), (0, 5, 6), (1, 2, 10)]:
    d1 = 1 * u1 - (F(10, 100) * u5 + F(89, 100) * u1 + F(1, 100) * u0)
    d2 = (F(11, 100) * u1 + F(89, 100) * u0) - (F(10, 100) * u5 + F(90, 100) * u0)
    close(f'Allais {u0},{u1},{u5}', d1, d2)
# section 12 capstone with original items
def test_value(ps, slots, item):
    total = 0
    for state, mass in ((0, 1 - ps[item]), (1, ps[item])):
        q = list(ps); q[item] = F(state)
        total += mass * allocation_loss(q, slots)
    return total
close('capstone item 4', test_value(probs, 2, 3), 40); close('capstone item 5', test_value(probs, 2, 4), 40)
expect('capstone', 0, '.8 × 34.4 + .2 × 62.4 = <strong>40</strong>')

# ---------- Part 1b: practice solutions ----------
P = practice
close('A threshold', F(15, 50), F(3, 10)); expect('A', 0, 'they cross at .3', P)
close('B low', F(6, 10) / 6, F(1, 10)); close('B high', 1 - F(6, 10) / 3, F(8, 10)); expect('B', 0, 'use the fallback between .1 and .8', P)
pr, acc = F(2, 10), F(75, 100)
close('C pos', pr * acc / (pr * acc + (1 - pr) * (1 - acc)), F(3, 7)); close('C neg', pr * (1 - acc) / (pr * (1 - acc) + (1 - pr) * acc), F(1, 13))
close('C follow risk', pr * (1 - acc) + (1 - pr) * (1 - acc), F(25, 100))
dem = {2: F(5, 10), 6: F(3, 10), 7: F(2, 10)}
dcost = lambda q: sum(m * abs(s - q) for s, m in dem.items())
for q in [2, 3, F(9, 2), 6]:
    close(f'D flat {q}', dcost(q), F(22, 10))
close('D 1', dcost(1), F(32, 10)); close('D 6.5', dcost(F(13, 2)), F(25, 10))
close('E threshold', F(14, 70), F(2, 10)); close('E coarse', release(F(15, 100), 70), F(105, 10)); close('E group', (release(F(5, 100), 70) + 14) / 2, F(875, 100))
expect('E', 0, 'averaging 8.75', P)
pr, se, fp = F(5, 100), F(9, 10), F(2, 10)
pf, ps_, nf, ns = pr * se, (1 - pr) * fp, pr * (1 - se), (1 - pr) * (1 - fp)
close('F post+', pf / (pf + ps_), F(9, 47)); close('F post-', nf / (nf + ns), F(1, 153))
close('F after', (pf + ps_) * 10 + 80 * nf, F(275, 100)); close('F evsi', evsi(pr, se, fp), F(125, 100))
pr, se, fp = F(6, 10), F(9, 10), F(3, 10)
close('G post+', pr * se / (pr * se + (1 - pr) * fp), F(9, 11)); close('G post-', pr * (1 - se) / (pr * (1 - se) + (1 - pr) * (1 - fp)), F(3, 17)); close('G evsi', evsi(pr, se, fp), 0)
close('H lambda', F(5, 13), F(5, 13)); close('H AB', 8 * F(5, 13), F(40, 13))
close('H cert A', F(6, 10) * 0 + F(4, 10) * 8, F(32, 10)); close('H cert B', F(6, 10) * 5, 3)
masses = [(50, F(5, 100)), (20, F(25, 100)), (0, F(7, 10))]
def cvar(alpha):
    tail, acc_ = 1 - alpha, F(0)
    total = F(0)
    for loss, m in masses:
        take = min(m, tail - acc_)
        if take <= 0: break
        total += take * loss; acc_ += take
    return total / tail
close('I .75', cvar(F(75, 100)), 26); close('I .9', cvar(F(9, 10)), 35); close('I mean', sum(l * m for l, m in masses), F(75, 10))
close('J G1', 40 * F(1, 10) - 5, -1); close('J G2', 40 * F(15, 100) - 5, 1)
sizes, sav = [4, 3, 3, 2], [8, 6, 6, 1]
best = max(sum(sav[i] for i in s) for r in range(5) for s in combinations(range(4), r) if sum(sizes[i] for i in s) <= 6)
close('K best', best, 12)
new = [F(5, 100), F(10, 100), F(15, 100), F(25, 100), F(40, 100), F(55, 100)]
close('L no test', allocation_loss(new, 2), 64); close('L item 4', test_value(new, 2, 3) + 1, 53); close('L item 5', test_value(new, 2, 4) + 1, 53)
close('L gross', allocation_loss(new, 2) - test_value(new, 2, 3), 12)
close('L one slot', allocation_loss(new, 1), 86)
one = min(test_value(new, 1, i) + 1 for i in range(6))
close('L one slot best', one, F(726, 10))
close('M', test_value(new, 2, 3) + 13, 65)
close('N threshold', F(8, 40), F(2, 10)); close('N weight', 1 / F(2, 10) - 1, 4)

# ---------- Part 2: leak scan ----------
leak_terms = {
    'A': ['faulty item costs 50', '17.5', '15/65', 'Handling costs 15'],
    'B': ['costs 6, predicting', '3(1 − p)', 'between .1 and .8'],
    'C': ['probability .75', '3/7', '1/13'],
    'D': ['2, 6 or 7', '[2, 6]', 'cost 2.2'],
    'E': ['.05 and .25', '14/70', '10.5', '8.75', 'damage is 70'],
    'F': ['9/47', '1/153', '2.75', '4.75', '3.75', 'sensitivity .9'],
    'G': ['9/11', '3/17', 'Prior fault probability .6', 'false-positive rate .3'],
    'H': ['(1, 9)', '(0, 8)', '(5, 0)', '40/13', '5/13'],
    'I': ['0, 20 and 50', 'CVaR = (2.5', ' 35,', 'mean is 7.5'],
    'J': ['.6 untreated', '.2 and .05', 'worth 40'],
    'K': ['4, 3, 3 and 2', '8, 6, 6 and 1', 'capacity of 6'],
    'L': ['.05, .10, .15, .25, .40', '−6, −2, 2, 10, 22', '72.6', 'gives 53'],
    'M': ['price of 13', '52 + 13', 'more than the no-test 64'],
    'N': ['costs 8 in either', 'gives γ = 4', '8/40'],
}
scan_targets = {'teaching body': body}
for src in SOURCES:
    scan_targets[src.name] = src.read_text(encoding='utf-8')
progs = subprocess.run(['node', '-e', """
import('./src/learn/data/decision-theory-examples.js').then(async m => {
  const lib = await import('./src/learn/data/decision-theory-library-example.js');
  const out = Object.values(m.decisionTheoryExamples).map(e => e.code + '\\n' + e.expected);
  out.push(lib.decisionLibraryExample.code + '\\n' + lib.decisionLibraryExample.expected);
  process.stdout.write(JSON.stringify(out));
});"""], cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
for k, chunk in enumerate(json.loads(progs.stdout)):
    scan_targets[f'programme {k}'] = chunk
leaks = []
for task, terms in leak_terms.items():
    for term in terms:
        global_hits = [name for name, s in scan_targets.items() if term in s]
        checks += 1
        if global_hits:
            leaks.append(f'{task}: "{term}" appears in {", ".join(global_hits)}')
        if term not in practice:
            failures.append(f'leak term for {task} not in practice text (stale scan term): "{term}"')

# ---------- Part 3: can any lab state reproduce a practice's inputs? ----------
# Each lab is described by its fixed inputs and the grid its controls can reach; the
# grids are read from the FlowSlider props in the lab source, and each fixed input is
# confirmed against the source text. A practice is reproducible in a lab when the lab
# models the same kind of problem and every practice input is fixed equal or reachable.
lab_source = SOURCES[1].read_text(encoding='utf-8')

def slider(name):
    m = re.search(r'name="' + re.escape(name) + r'"[^/]*?min=\{([\d.]+)\} max=\{([\d.]+)\} step=\{([\d.]+)\}', lab_source)
    if not m:
        failures.append(f'slider "{name}" not found in lab source')
        return lambda v: False
    lo, hi, step = (F(x) for x in m.groups())
    return lambda v: lo <= F(v) <= hi and (F(v) - lo) % step == 0

def fixed(*values, evidence):
    global checks
    checks += 1
    if evidence not in lab_source:
        failures.append(f'lab fixed input evidence not found: {evidence}')
    return lambda v: any(F(v) == F(x) if not isinstance(x, tuple) else v == x for x in values)

labs = {
    'L1 risk lines': ('binary table', {'damage': fixed(80, evidence='[[0, 80], [handling, handling]]'), 'quarantine': slider('Quarantine cost'), 'p': slider('Fault probability p')}),
    'L2 joint grid': ('signal rule', {'accuracy': fixed('0.8', evidence='[[0.8, 0.2], [0.2, 0.8]]'), 'prior': slider('Prior P(high)')}),
    'L3 provisioning': ('newsvendor', {'demand': fixed((0, 2, 10), evidence='ProvisioningLab'), 'under': slider('Shortage cost per unit')}),
    'L4 fallback': ('fallback', {'fn': fixed(8, evidence='8p, 2(1 − p)'), 'fp': fixed(2, evidence='8p, 2(1 − p)'), 'fallback': slider('Fallback expected loss')}),
    'L6 test tree': ('test', {'sens': fixed('0.8', evidence='TestTreeLab'), 'fpr': fixed('0.1', evidence='TestTreeLab'), 'damage': fixed(80, evidence='TestTreeLab'), 'quarantine': fixed(10, evidence='TestTreeLab'), 'prior': slider('Prior fault probability')}),
    'L7 minimax mix': ('mixture', {'rules': fixed(((0, 6), (4, 0)), evidence="['A', 0, 6, 'release'], ['B', 4, 0, 'quarantine']"), 'lambda': slider('Weight λ on rule A')}),
    'L9 tail fill': ('tail', {'losses': fixed((100, 10, 0), evidence='TailFillLab'), 'alpha': slider('Level α')}),
    'L10 capstone': ('capstone', {'items': fixed(tuple(probs), evidence='inspectionProbabilities')}),
}
practices = {
    'A': ('binary table', {'damage': 50, 'quarantine': 15, 'p': '0.3'}),
    'B': ('fallback', {'fn': 6, 'fp': 3, 'fallback': '0.6'}),
    'C': ('signal rule', {'accuracy': '0.75', 'prior': '0.2'}),
    'D': ('newsvendor', {'demand': (2, 6, 7), 'under': 1}),
    'E': ('binary table', {'damage': 70, 'quarantine': 14, 'p': '0.15'}),
    'F': ('test', {'sens': '0.9', 'fpr': '0.2', 'damage': 80, 'quarantine': 10, 'prior': '0.05'}),
    'G': ('test', {'sens': '0.9', 'fpr': '0.3', 'damage': 80, 'quarantine': 10, 'prior': '0.6'}),
    'H': ('mixture', {'rules': ((0, 8), (5, 0))}),
    'I': ('tail', {'losses': (50, 20, 0), 'alpha': '0.75'}),
    'L': ('capstone', {'items': tuple(new)}),
    'M': ('capstone', {'items': tuple(new)}),
    'N': ('binary table', {'damage': 40, 'quarantine': 8}),
}
# The F values of the capstone items are Fractions; compare item tuples exactly.
labs['L10 capstone'][1]['items'] = lambda v: tuple(v) == tuple(probs)
for task, (kind, inputs) in practices.items():
    for lab, (lab_kind, reach) in labs.items():
        checks += 1
        if kind != lab_kind:
            continue
        if all(key in reach and reach[key](value) for key, value in inputs.items()):
            leaks.append(f'{task}: every input is reachable in lab {lab}')
reachability = sorted(f'{t} vs {l}' for t, (k, _) in practices.items() for l, (lk, _) in labs.items() if k == lk)

print(f'checks {checks}, failures {len(failures)}, leaks {len(leaks)}')
print('lab reachability compared:', '; '.join(reachability))
for f in failures:
    print('FAIL', f)
for l in leaks:
    print('LEAK', l)
sys.exit(1 if failures or leaks else 0)
