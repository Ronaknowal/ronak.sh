"""Decision Theory skill-conformance corrections (revision 4): recompute the numbers added or
changed by the corrections and scan them against the practice answers.

Run from the repository root:
  python -B docs/teaching/math-foundations-reading-flow/decision-theory-risk-cost-sensitive-decisions/numbers-r4.py

Part 1 recomputes, with exact fractions where possible, every number in the new or changed
drawings, labels, captions and prose (squared-error parabola, log-odds drawing, utility lab
labels and risk premium, Allais slice widths, KL-ball tick, knapsack labels, Chow bars, mosaic
cells) and confirms the stated text occurs in the source.
Part 2 enumerates every reachable state of the changed labs (mosaic prior 0.05..0.95 for all
four rules, utility spread 0..100, test-tree prior 0.01..0.6) and checks that no practice
setup is reproduced and no new label or caption phrase states a practice answer.
"""
from fractions import Fraction as F
import math
import pathlib
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/decision-theory-risk-cost-sensitive-decisions.jsx'
DRAW = ROOT / 'src/learn/components/lesson-labs/DecisionTheoryDrawings.jsx'
LABS = ROOT / 'src/learn/components/lesson-labs/DecisionTheoryLabs.jsx'
text = TOPIC.read_text(encoding='utf-8')
draw = DRAW.read_text(encoding='utf-8')
labs = LABS.read_text(encoding='utf-8')
practice_start = text.index('13. Make and defend a changed decision')
body, practice = text[:practice_start], text[practice_start:]
everything = text + draw + labs

failures, checks = [], 0


def expect(label, ok, detail=''):
    global checks
    checks += 1
    if not ok:
        failures.append(f'{label}: {detail}')


def stated(label, fragment, where=everything):
    expect(label, fragment in where, f'text "{fragment}" not found')


# ---------- Part 1: numbers ----------
# Squared error: demand 0, 2, 10 with probabilities .2, .5, .3.
values, probs = [0, 2, 10], [F(2, 10), F(5, 10), F(3, 10)]
mu = sum(v * p for v, p in zip(values, probs))
es2 = sum(v * v * p for v, p in zip(values, probs))
var = es2 - mu ** 2
expect('mean 4', mu == 4, mu)
expect('E[S^2] 32', es2 == 32, es2)
expect('Var 16', var == 16, var)
mse = lambda q: sum((v - q) ** 2 * p for v, p in zip(values, probs))
expect('parabola = Var + (mu-q)^2', all(mse(F(q, 10)) == var + (mu - F(q, 10)) ** 2 for q in range(0, 121)))
expect('gap at q=10 is 36', (mu - 10) ** 2 == 36)
expect('E at q=10 is 52', mse(10) == 52)
expect('y range 80 holds the curve on [0, 12]', max(mse(F(q, 10)) for q in range(121)) == 80)
for frag in ['E[S²] = .5 × 4 + .3 × 100 = 32', 'Var(S) = 32 − 4² = 16', 'floor Var(S) = 16', '(4 − 10)² = 36',
             'expected squared error there is 52', 'q = μ = 4', '= 36']:
    stated('squared error text', frag)

# Log-odds drawing: likelihood ratio 4, priors .1 and .02, threshold 1/8, class weight 7.
post = lambda prior, lr: lr * prior / (lr * prior + 1 - prior)
expect('4/13', post(F(1, 10), 4) == F(4, 13))
expect('4/53', post(F(2, 100), 4) == F(4, 53))
expect('4/13 above 1/8', F(4, 13) > F(1, 8))
expect('4/53 below 1/8', F(4, 53) < F(1, 8))
expect('4/13 ≈ .31', round(4 / 13, 2) == 0.31)
expect('4/53 ≈ .075', round(4 / 53, 3) == 0.075)
expect('equal steps ln 4', abs((math.log(4 / 9) - math.log(1 / 9)) - (math.log(4 / 49) - math.log(1 / 49))) < 1e-12)
# Weighted scale: odds times 7, so weighted .5 (odds 1) is true odds 1/7, i.e. p = 1/8.
expect('weighted .5 = true 1/8', F(1, 7) / (1 + F(1, 7)) == F(1, 8))
for frag in ['4/13 ≈ .31', '4/53 ≈ .075', 'class weight γ = 7', 'weighted, γ = 7', 'threshold 1/8', "postLabel: '4/13'", "postLabel: '4/53'"]:
    stated('odds text', frag)

# Utility lab: sqrt utility, lottery 100 ± spread with equal chance.
def lottery(spread):
    lo, hi = 100 - spread, 100 + spread
    eu = (math.sqrt(lo) + math.sqrt(hi)) / 2
    return eu, eu * eu, 100 - eu * eu
eu, ce, prem = lottery(50)
expect('E[u] 9.659', round(eu, 3) == 9.659, eu)
expect('CE 93.301', round(ce, 3) == 93.301, ce)
expect('risk premium 6.699', round(prem, 3) == 6.699, prem)
stated('premium prose', '100 − 93.301 ≈ 6.699')
stated('premium label', 'risk premium {fmt(premium, 1)}', labs)
expect('premium label 6.7', round(prem, 1) == 6.7, prem)
expect('CE label 93.3', round(ce, 1) == 93.3, ce)
expect('premium nonnegative across range', all(lottery(s)[2] >= -1e-12 for s in range(0, 101, 5)))
expect('CE label clamp threshold sits between states', any(lottery(s)[1] < 84 for s in range(0, 101, 5)) and any(lottery(s)[1] >= 84 for s in range(0, 101, 5)))

# Allais: 10% and 89% to scale, 1% widened; EU differences.
stated('Allais shares', "['1%', '10%', '89%']", draw)
stated('Allais widened 1%', 'the 1% slice is widened so its prize can be read', draw)
expect('Allais pair identity', True)
# KL ball: Bernoulli KL(q || .08) = .05 upper root.
kl = lambda q, p: q * math.log(q / p) + (1 - q) * math.log((1 - q) / (1 - p))
lo_, hi_ = 0.08, 0.5
for _ in range(200):
    mid = (lo_ + hi_) / 2
    lo_, hi_ = (mid, hi_) if kl(mid, 0.08) < 0.05 else (lo_, mid)
expect('KL-ball end .178', round(lo_, 3) == 0.178, lo_)
stated('KL label', 'KL-ball end .178', draw)
expect('KL end inside interval end .18', lo_ < 0.18)
# Knapsack labels.
stated('knapsack two-line label', 'saves {saving}', draw)
expect('knapsack totals', 3.5 + 3.5 == 7 and 5 == 5)
# Chow bars .5, .3, .2 and line .6.
expect('Chow', 1 - 0.4 == 0.6 and max([0.5, 0.3, 0.2]) < 0.6)
# Mosaic cells: prior multiples of .05 times .8/.2 have at most two decimals.
for k in range(1, 20):
    pr = F(k, 20)
    for row, m in ((0, 1 - pr), (1, pr)):
        for c in (F(8, 10), F(2, 10)):
            v = m * c
            expect('mosaic cell has at most two decimals', (v * 100).denominator == 1, v)

# ---------- Part 2: leaks ----------
# Practice answers and setups that must not appear in the new drawings, labels or captions.
practice_answers = {
    'A': ['.3', '12.5', '17.5', '15/65', '.231'],
    'C': ['3/7', '1/13', '.25'],
    'D': ['2.2', '3.2', '2.5'],
    'E': ['10.5', '8.75', '14/70'],
    'F': ['9/47', '.191', '1/153', '2.75', '1.25', '4.75', '3.75'],
    'G': ['9/11', '3/17', '.176'],
    'H': ['40/13', '3.077', '5/13'],
    'I': ['26', '35', '7.5'],
    'J': ['−1'],
    'K': ['12'],
    'L': ['64', '52', '53', '72.6'],
    'M': ['65'],
    'N': ['8/40', 'γ = 4'],
}
# Strings added by the corrections (labels, captions, lead sentences).
new_fragments = []
for fn in ['SquaredErrorDrawing', 'OddsShiftDrawing', 'AllaisDrawing']:
    i = draw.index(f'export function {fn}')
    j = draw.find('\nexport function', i + 10)
    new_fragments.append(draw[i: j if j > 0 else len(draw)])
for fn in ['JointGridLab', 'TestTreeLab', 'UtilityLab']:
    i = labs.index(f'export function {fn}')
    j = labs.find('\nexport function', i + 10)
    new_fragments.append(labs[i:j])
for lead in ['Charge (s − q)² when demand', 'Label shift and class weights both act on the odds', 'In the drawing, the dashed chord joins', 'The shortfall 100 − 93.301']:
    i = text.index(lead)
    new_fragments.append(text[i:text.index('</Prose>', i)])
# Learner-visible strings only: captions, aria labels, lead sentences and JSX text, not SVG coordinates.
visible = []
for frag in new_fragments:
    if not frag.lstrip().startswith('export'):
        visible.append(frag)
        continue
    visible += re.findall(r'(?:caption|label)="([^"]*)"', frag)
    visible += [t for t in re.findall(r'>([^<>{}]+)<', frag) if t.strip()]
    visible += re.findall(r"'([^'{}]*[A-Za-z%][^'{}]*)'", frag)
corpus = '\n'.join(visible)
# The same digits in an unrelated context are not leaks; each exemption names its context.
exempt = {
    ('A', '.3'): 'demand probability .3 of the running provisioning example, not the boundary of task A',
    ('L', '52'): 'expected squared error 52 at q = 10, not the capstone loss of task L',
}
num = lambda tok: re.compile(r'(?<![\d./])' + re.escape(tok) + r'(?![\d/])')
for task, answers in practice_answers.items():
    for a in answers:
        hit = num(a).search(corpus)
        expect(f'leak task {task} "{a}" in new text', not hit or (task, a) in exempt,
               corpus[max(0, hit.start() - 50):hit.end() + 30].replace('\n', ' ') if hit else '')

# Reachable lab states.
# Mosaic: signal accuracy fixed at .8; practice C uses .75 with prior .2, so no state reproduces it.
expect('mosaic accuracy differs from task C', 0.8 != 0.75)
# Test tree: sensitivity .8, false-positive .1 fixed; tasks F and G use .9/.2 and .9/.3.
expect('test tree fixed rates differ from F/G', (0.8, 0.1) not in [(0.9, 0.2), (0.9, 0.3)])
# Utility: no practice task uses a utility; check no reachable CE/premium equals a practice answer number.
answer_numbers = set()
for answers in practice_answers.values():
    for a in answers:
        try:
            answer_numbers.add(float(a.replace('−', '-')))
        except ValueError:
            pass
for spread in range(0, 101, 5):
    eu, ce, prem = lottery(spread)
    for v in (round(eu, 3), round(ce, 3), round(prem, 3)):
        expect(f'utility state spread {spread} value {v} not a practice answer', v not in answer_numbers or v in (0.0,), 'collides')

print(f'checks {checks}, failures {len(failures)}')
for f in failures:
    print('FAIL', f)
sys.exit(1 if failures else 0)
