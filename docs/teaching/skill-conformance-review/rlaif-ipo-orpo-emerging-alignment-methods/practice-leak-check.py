"""Recompute the revised practice answers and check they are not given away.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/rlaif-ipo-orpo-emerging-alignment-methods/practice-leak-check.py

Checks, for practices 1, 2, 6, 8, 9 and 10:
1. every number in each worked solution is recomputed here;
2. no answer string appears in the lesson body (everything before section 13),
   in the lab source, or in the bundled observation files;
3. no lab control combination reproduces the practice setup (the slider grids
   and fixed values below are read from RLAIFMethodsFlow.jsx).
"""
import itertools
import json
import math
import pathlib
import re

ROOT = pathlib.Path('.')
TOPIC = ROOT / 'docs/teaching/llm-architecture-training/rlaif-ipo-orpo-emerging-alignment-methods'
LAB = ROOT / 'src/learn/components/lesson-labs/RLAIFMethodsFlow.jsx'
OBS = ROOT / 'public/learn/examples/rlaif-methods/observations'

sig = lambda x: 1 / (1 + math.exp(-x))

results = {}

# Practice 1: log option scores in both orders.
a_first = sig(-0.9 - (-2.1))
b_first_slot1 = sig(-1.2 - (-0.6))
a_second = 1 - b_first_slot1
p1 = {
    'pass1_A': a_first,
    'pass2_slot1': b_first_slot1,
    'pass2_A': a_second,
    'mapped': (a_first + a_second) / 2,
    'gap': abs(a_first - a_second),
    'wrong_average': (a_first + b_first_slot1) / 2,
}
results['1'] = p1

# Practice 2: reward scores .35 and 1.3, target q=.62.
q, gap = 0.62, 0.35 - 1.3
p = sig(gap)
results['2'] = {
    'gap': gap,
    'p': p,
    'full_loss': -q * math.log(p) - (1 - q) * math.log(1 - p),
    'derivative': p - q,
    'weighted_loss': -q * math.log(p),
    'weighted_derivative': q * (p - 1),
    'optimum_gap': math.log(q / (1 - q)),
}

# Practice 6: four actions, observed A>B and C>D with target log 4.
c = math.log(4)
pols = [[.4, .1, .4, .1], [.16, .04, .64, .16]]
p6 = []
for pol in pols:
    assert abs(sum(pol) - 1) < 1e-12
    hAB = math.log(pol[0] / pol[1])
    hCD = math.log(pol[2] / pol[3])
    p6.append({'sum': sum(pol), 'lossAB': (hAB - c) ** 2, 'lossCD': (hCD - c) ** 2,
               'mass_AB': pol[0] + pol[1], 'A_over_C': pol[0] / pol[2]})
results['6'] = p6

# Practice 8: unequal token probabilities, lambda .25, response-only imitation -a.
A, B = [.5, .2, .4], [.6, .3]
a8 = math.log(math.prod(A)) / 3
b8 = math.log(math.prod(B)) / 2
odds = lambda x: x - math.log(1 - math.exp(x))
m8 = odds(a8) - odds(b8)
loss8 = math.log1p(math.exp(-m8))
da8 = -sig(-m8) / (1 - math.exp(a8))
results['8'] = {'a': a8, 'b': b8, 'qA': math.exp(a8), 'qB': math.exp(b8), 'margin': m8,
                'contrast_loss': loss8, 'total': -a8 + .25 * loss8, 'dcontrast_da': da8,
                'dtotal_da': -1 + .25 * da8, 'summed_margin': odds(math.log(math.prod(A))) - odds(math.log(math.prod(B)))}

# Practice 9: features 2 and 7 at w=0, learning rate .04.
xA, xB, lr = 2, 7, 0.04
imit = -xA * (1 - sig(0))
contrast = -(1 - sig(0)) * (xA - xB)
p9 = {'imitation': imit, 'contrast': contrast, 'cancel_lambda': -imit / contrast}
for lam in (0.2, 0.6):
    total = imit + lam * contrast
    p9[f'total_{lam}'] = total
    p9[f'after_{lam}'] = 0 - lr * total
results['9'] = p9

# Practice 10: 1-5 ratings.
masses = {1: .1, 3: .2, 4: .3, 5: .4}
E = sum(k * v for k, v in masses.items())
results['10'] = {'expected': E, 'unit': (E - 1) / 4, 'signed': 2 * (E - 1) / 4 - 1}

manuscript = (TOPIC / 'lesson.md').read_text(encoding='utf-8')
body, practice = manuscript.split('## 13. Try the mechanism on new inputs')
practice = practice.split('## 14. Continue learning')[0]
lab = LAB.read_text(encoding='utf-8')
observations = '\n'.join(p.read_text(encoding='utf-8') for p in OBS.glob('*.json'))

# Answer strings exactly as printed in the solutions; each must appear in its
# practice and nowhere in the body, lab source or observations.
answers = {
    '1': ['.768525', '.354344', '.645656', '.707091', '.122868', '.561434'],
    '2': ['.278885', '.915956', '.341115', '.791713', '.447091', '.489548'],
    '6': ['[.4, .1, .4, .1]', '[.16, .04, .64, .16]'],
    '8': ['1.293675', '−1.222797', '−.891186', '−1.661706'],
    '9': ['+2.5', '−1+2.5λ', '+.02', 'λ=.4'],
    '10': ['3.9', '.725', '.45'],
}
leaks = []
for n, strings in answers.items():
    for text in strings:
        if text not in practice:
            leaks.append(f'practice {n}: answer {text} missing from its own solution')
        # Match whole numbers only: '.45' must not match inside '0.4512'.
        pattern = re.compile(r'(?<![0-9.])' + re.escape(text) + r'(?![0-9])')
        for name, where in (('body', body), ('lab', lab), ('observations', observations)):
            if pattern.search(where):
                leaks.append(f'practice {n}: {text} appears in {name}')

# Lab reachability. D05: both sliders on a 0.05 grid in [0,1]; it prints mapped
# target and gap. Practice 1's per-pass probabilities are off that grid.
grid05 = [round(i * 0.05, 2) for i in range(21)]
reach1 = any(abs(f - p1['pass1_A']) < 5e-4 and abs(s - p1['pass2_slot1']) < 5e-4
             for f in grid05 for s in grid05)
# D09: q on 0.05 grid, score gap on 0.1 grid in [-5,5]; D08: gap = g on a 0.1 grid.
grid_gap = [round(-5 + i * 0.1, 1) for i in range(101)]
reach2 = any(abs(qq - 0.62) < 1e-9 for qq in grid05) or any(abs(g - (-0.95)) < 1e-9 for g in grid_gap)
# D25: xA is fixed at 1 and xB is an integer in [-3, 4]; practice 9 needs xA=2, xB=7.
reach9 = any(xa == 2 and xb == 7 for xa, xb in itertools.product([1], range(-3, 5)))
# D11: ratings 1..10 mapped by (E-5.5)/4.5; practice 10 uses a 1..5 scale and [0,1] map.
reach10 = False
# D23 fixes A at [.8, .5] and gives B identical probabilities; D24 prints the margin and
# contrast loss for typed scores but never the combined loss or its derivative.
reach8 = False
# D22: three actions only; practice 6 needs four actions and two disjoint pairs.
reach6 = False
reach = {'1': reach1, '2': reach2, '6': reach6, '8': reach8, '9': reach9, '10': reach10}
for n, hit in reach.items():
    if hit:
        leaks.append(f'practice {n}: a lab control combination reproduces the setup')

report = {'results': results, 'reachable': reach, 'leaks': leaks}
print(json.dumps(report, indent=1, ensure_ascii=False))
(pathlib.Path('docs/teaching/skill-conformance-review/rlaif-ipo-orpo-emerging-alignment-methods') / 'practice-leak-check.json').write_text(json.dumps(report, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
if leaks:
    raise SystemExit(1)
