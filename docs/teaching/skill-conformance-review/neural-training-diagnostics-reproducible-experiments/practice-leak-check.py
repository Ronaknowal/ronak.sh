"""Practice leak check for Neural Training Diagnostics & Reproducible Experiments.

Recomputes every practice answer, then searches the lesson body (everything outside the
practice blocks), the lab and drawing sources, and the downloadable programmes and records
for the practice setups and answers. It also confirms that each numerical practice uses a
value the corresponding lab control cannot accept. Run: python -B practice-leak-check.py
"""
from fractions import Fraction as F
from math import sqrt
from pathlib import Path
import json, re, sys

ROOT = Path(__file__).resolve().parents[4]
topic = (ROOT / 'src/learn/data/topics/neural-training-diagnostics-reproducible-experiments.jsx').read_text(encoding='utf-8')
labs = ''.join(p.read_text(encoding='utf-8') for p in (ROOT / 'src/learn/components/lesson-labs').glob('DiagnosticsFlow*.jsx'))
assets = ROOT / 'public/learn-assets/neural-training-diagnostics-reproducible-experiments'
programmes = ''.join(p.read_text(encoding='utf-8') for p in assets.iterdir() if p.suffix in {'.py', '.md', '.json'} and not p.name.startswith('wine-seed') and p.name != 'wine-pairs.json')
checks = []
def check(name, ok):
    checks.append((name, bool(ok)))

# ---- recompute answers
a, b = [212, 198, 225, 240], [205, 201, 214, 229]
d = [y - x for x, y in zip(a, b)]
mean = F(sum(d), 4); var = sum((F(v) - mean) ** 2 for v in d) / 3
check('changed-score differences', d == [-7, 3, -11, -11])
check('changed-score mean -6.5', mean == F(-13, 2))
check('changed-score squares sum 131', sum((F(v) - mean) ** 2 for v in d) == 131)
check('changed-score SD 6.61', round(sqrt(var), 2) == 6.61 and round(float(var), 2) == 43.67)
xs, ys, w, r = [F(6), F(1)], [F(2), F(4)], F(1, 2), F(1, 50)
g = sum((w * x - y) * x for x, y in zip(xs, ys)) / 2
check('case A gradient 1.25', g == F(5, 4))
check('case A next weight 0.475', w - r * g == F(19, 40))
t, w0, eta, mu = F(6), F(2), F(1, 4), F(3, 5)
g0 = w0 - t; v1 = g0; w1 = w0 - eta * v1; g1 = w1 - t
full_v = mu * v1 + g1; full_w = w1 - eta * full_v; reset_w = w1 - eta * g1
check('case D first update', (g0, v1, w1, g1) == (-4, -4, 3, -3))
check('case D full 4.35 / reset 3.75', (full_v, full_w, reset_w) == (F(-27, 5), F(87, 20), F(15, 4)))
check('ReLU transfer coefficients', (lambda c1: (c1, 4 - 3 * c1))(F(-3)) == (-3, 13))
check('variance transfer .3', F(2, 10) + F(9, 10) / 9 == F(3, 10))
x3, y3 = [F(1), F(3)], [F(2), F(0)]
g3 = sum((F(1, 2) * x - y) * x for x, y in zip(x3, y3)) / 2
check('section 3 explanation gradient 1.5 and weight 0.35', g3 == F(3, 2) and F(1, 2) - F(1, 10) * g3 == F(7, 20))

# ---- body = topic without the practice blocks
body = topic
for start, stop in [('<details><summary>Changed-score practice and hint</summary>', '</details>\n\n<H2>{"8.'),
                    ('<section className="lesson-ending lesson-ending--practice"', '</section>')]:
    i = body.index(start); j = body.index(stop, i)
    body = body[:i] + body[j:]
pages = {'body': body, 'labs': labs, 'programmes': programmes}
needles = {
    'changed-score setup': ['212, 198', '205, 201', 'perplex'],
    'changed-score answers': ['−6.5', '-6.5', '6.61', '43.67', '−7, 3, −11'],
    'case A setup/answers': ['x=[6,1]', 'y=[2,4]', '0.475', '19/40', '0.02(1.25)'],
    'case B setup/answers': ['house price', '4\\times10', '900,000', 'dead'],
    'case C setup/answers': ['fine-tune', 'frozen backbone', 'requires_grad=False'],
    'case D setup/answers': ['(w-6)', 'w-6', '4.35', '3.75', '−5.4', '87/20'],
    'retired answers': ['29/40', '0.725', '13/4', '23/8', '3.25', '2.875', '1/625', 'paired_practice', 'restart_practice', 'independent_case_a', '0.80, 0.83'],
}
for where, text in pages.items():
    for name, words in needles.items():
        hits = [w for w in words if (re.search(r'(?<![\d.])' + re.escape(w) + r'(?!\d)', text) if re.fullmatch(r'[−\-\d./]+', w) else w in text)]
        check(f'{name} absent from {where}' + (f' (found {hits})' if hits else ''), not hits)

# ---- lab ranges cannot reach the numerical setups
check('scalar labs limit x to [-5, 5] (case A needs x = 6)', 'min={-limit} max={limit}' in labs and 'limit=5' in labs)
check('restart labs limit the target to [-5, 5] or fix it at 3 (case D needs 6)', 'label="Target (minimum of L)" value={c.state.target} min={-5} max={5}' in labs and "target: 3" in (ROOT / 'src/learn/components/lesson-labs/DiagnosticsFlowState.jsx').read_text(encoding='utf-8'))
check('pair lab scores are at most 100 (practice perplexities exceed 190)', "max={c.state.unit==='accuracy'?1:100}" in labs)
check('variance lab private variance fixed at 0.6 (transfer uses 0.9)', 'privateVariance = .6' in (ROOT / 'src/learn/data/diagnostics-reading-models.js').read_text(encoding='utf-8'))

failed = [n for n, ok in checks if not ok]
result = dict(result='PASS' if not failed else 'FAIL', count=len(checks), failed=failed)
print(json.dumps(result, indent=2))
sys.exit(1 if failed else 0)
