"""Practice-leak and arithmetic check for the revised tasks C, E, F, G, I and J.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/multi-label-multi-output-learning/practice_leak_check.py
It recomputes every number the revised solutions state, confirms that each task's inputs lie outside
the reachable set of the lab that teaches the same mechanism, and searches the lesson body, every
lesson component and every saved programme output for the tasks' distinctive setup phrases and answers.
"""
from fractions import Fraction as F
from math import copysign, gcd
from pathlib import Path
import json
import re
import sys

ROOT = Path.cwd()
TOPIC = ROOT / 'src/learn/data/topics/multi-label-multi-output-learning.jsx'
LABS = sorted((ROOT / 'src/learn/components/lesson-labs').glob('MultiLabelReadingFlow*.jsx'))
OUTPUTS = sorted((ROOT / 'public/learn-code/multi-label-multi-output-learning').glob('*.txt'))
results = {'arithmetic': {}, 'reach': {}, 'phrases': {}}
failures = []


def check(name, condition, detail=''):
    results['arithmetic' if name.startswith('calc') else 'reach'][name] = bool(condition)
    if not condition:
        failures.append(f'{name} {detail}')


# C: masses .385/.065/.255/.295 for 00/01/10/11.
m = {'00': F(385, 1000), '01': F(65, 1000), '10': F(255, 1000), '11': F(295, 1000)}
pa, pb = m['10'] + m['11'], m['01'] + m['11']
check('calc C marginals', (pa, pb) == (F(55, 100), F(36, 100)))
check('calc C mode', max(m, key=m.get) == '00')
check('calc C greedy AB', m['11'] / pa > F(1, 2) and round(float(m['11'] / pa), 3) == .536)
check('calc C greedy BA', m['10'] / (m['00'] + m['10']) < F(1, 2) and round(float(m['10'] / (m['00'] + m['10'])), 3) == .398)
hamming = {k: float(((1 - pa if k[0] == '1' else pa) + (1 - pb if k[1] == '1' else pb)) / 2) for k in m}
check('calc C hamming', [round(hamming[k], 3) for k in ['10', '00', '11', '01']] == [.405, .455, .545, .595])
check('calc C subset', float(1 - m['00']) == .615)
# The connected joint-count editor accepts integer counts 0..50 per cell; the law needs counts 77:13:51:59.
counts = [385, 65, 255, 295]
g = 0
for value in counts:
    g = gcd(g, value)
check('reach C counts editor', max(value // g for value in counts) > 50, 'law representable with counts <= 50')

# E: share .4, low rates A .2 / B .3, high rates A .7 / B .8.
s, la, lb, ha, hb = F(4, 10), F(2, 10), F(3, 10), F(7, 10), F(8, 10)
PA, PB, J = (1 - s) * la + s * ha, (1 - s) * lb + s * hb, (1 - s) * la * lb + s * ha * hb
check('calc E', (PA, PB, J, J / PA, J - PA * PB) == (F(2, 5), F(1, 2), F(13, 50), F(13, 20), F(3, 50)))
context = (ROOT / 'src/learn/components/lesson-labs/MultiLabelReadingFlowContext.jsx').read_text(encoding='utf8')
check('reach E context lab uses one rate for both labels', 'P(A=1)=P(B=1)' in context and 'pooledContext(low, high, share)' in context)

# F: scores .6,.6,.6,.3 with truth 1,0,0,1.
def f1(cut):
    scores, truth = [.6, .6, .6, .3], [1, 0, 0, 1]
    tp = sum(s >= cut and t for s, t in zip(scores, truth))
    fp = sum(s >= cut and not t for s, t in zip(scores, truth))
    fn = sum(s < cut and t for s, t in zip(scores, truth))
    return F(2 * tp, 2 * tp + fp + fn) if tp + fp + fn and tp else F(0)
check('calc F', [f1(c) for c in (.3, .6, .61)] == [F(2, 3), F(2, 5), 0])

# G: weights 6 and 2, q=.6, costs FN 3 / FP 2.
ratio, q = F(6, 2), F(6, 10)
odds_p = q / (1 - q) / ratio
p = odds_p / (1 + odds_p)
check('calc G', p == F(1, 3) and F(2, 5) == F(2, 2 + 3) and 2 * (1 - p) > 3 * p and q >= F(2, 5))
thresholds = (ROOT / 'src/learn/components/lesson-labs/MultiLabelReadingFlowThresholds.jsx').read_text(encoding='utf8')
check('reach G weighting lab has one positive weight and no cost decision', 'label="Positive BCE weight c"' in thresholds and 'cost' not in thresholds.split('export function WeightedOddsFigure')[1].split('FlowReadout>')[1].lower())

# I: five rows, Temperature [0,0,2,2,2], Energy [0,0,0,60,60] Wh, then kWh.
def sse(values):
    mean = F(sum(values), len(values))
    return sum((F(v) - mean) ** 2 for v in values)
T, E = [0, 0, 2, 2, 2], [0, 0, 0, 60, 60]
raw = [sse(T[:c]) + sse(T[c:]) + sse(E[:c]) + sse(E[c:]) for c in range(1, 5)]
kwh = [sse(T[:c]) + sse(T[c:]) + sse([F(v, 1000) for v in E[:c]]) + sse([F(v, 1000) for v in E[c:]]) for c in range(1, 5)]
check('calc I raw', raw == [3603, 2400, F(8, 3), 2704] and raw.index(min(raw)) == 2)
check('calc I kWh', [round(float(v), 4) for v in kwh] == [3.0036, .0024, 2.6667, 4.0027] and kwh.index(min(kwh)) == 1)
partitions = (ROOT / 'src/learn/components/lesson-labs/MultiLabelReadingFlowPartitions.jsx').read_text(encoding='utf8')
check('reach I partition labs hold four rows', 'const reference = [[0, 0, 2, 2], [0, 100, 100, 100]];' in partitions and 'mask.length !== 4' not in partitions)

# J: three outputs, row (2,-1,2), lambda 1.2.
row, lam = [2, -1, 2], 1.2
norm = sum(v * v for v in row) ** .5
grouped = [round((1 - lam / norm) * v, 10) for v in row]
separate = [round(copysign(max(abs(v) - lam, 0), v), 10) for v in row]
check('calc J', norm == 3 and grouped == [1.2, -.6, 1.2] and [abs(v) for v in separate] == [.8, 0, .8])
sharing = (ROOT / 'src/learn/components/lesson-labs/MultiLabelReadingFlowFeatureSharing.jsx').read_text(encoding='utf8')
check('reach J feature-row lab has two output columns', 'label="Proximal row U0"' in sharing and 'label="Proximal row U1"' in sharing and 'U2' not in sharing)

# Phrase search outside the practice section.
topic = TOPIC.read_text(encoding='utf8')
body = topic.split('data-lesson-ending="practice"')[0]
haystack = {'lesson body': body}
haystack.update({path.name: path.read_text(encoding='utf8') for path in LABS + OUTPUTS})
phrases = ['.385', '.065', '.255', '.295', '.536', '.398', 'router', '.6,.6,.6', '[.6,.6,.6,.3]', 'weight 6', 'q=.6', 'screening',
           '0,0,2,2,2', '[0,0,0,60,60]', '3603', '2704', '4.0027', '(2,−1,2)', '1.2,−.6,1.2', '.8,0,.8', 'λ=1.2', '.26/.40']
for phrase in phrases:
    pattern = re.compile(r'(?<![\d.])' + re.escape(phrase) + r'(?!\d)')
    hits = [name for name, text in haystack.items() if pattern.search(text)]
    results['phrases'][phrase] = hits
    if hits:
        failures.append(f'phrase {phrase!r} in {hits}')

results['failures'] = failures
out = Path(__file__).with_name('practice-leak-check.json')
out.write_text(json.dumps(results, indent=1, ensure_ascii=False), encoding='utf8')
print('failures:', failures or 'none')
sys.exit(1 if failures else 0)
