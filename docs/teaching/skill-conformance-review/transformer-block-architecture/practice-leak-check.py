"""Check the practice answers of the Transformer block lesson.

Run with: python -B practice-leak-check.py   (from any folder)
1. Recomputes every numerical answer and checks that it appears in the practice section.
2. Checks that no distinctive answer, and no setup of a practice, appears in the body, the
   drawings' source, the shown programmes or the published notes.
3. Enumerates the labs that calculate the same kind of quantity over every slider step.
"""
import itertools, math, re
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[4]
topic = (ROOT / 'src/learn/data/topics/transformer-block-architecture.jsx').read_text(encoding='utf8')
body, practice = topic.split('data-lesson-ending="practice"')
practice = practice.split('data-lesson-ending="resources"')[0]
other = body + ''.join((ROOT / p).read_text(encoding='utf8') for p in [
    *(f'src/learn/components/lesson-labs/TransformerBlock{n}.jsx' for n in ('FlowFigures', 'Labs', 'MovementLabs')),
    'public/learn-code/transformer-block-architecture/movement_study.py', 'public/learn-code/transformer-block-architecture/data-provenance.md'])
E = 1e-5
ln = lambda x: (x - x.mean()) / np.sqrt(x.var() + E)
rms = lambda x: x / np.sqrt((x ** 2).mean() + E)
short = lambda v, d: f'{v:.{d}f}'.replace('-', '−').replace('0.', '.', 1) if abs(v) < 1 else f'{v:.{d}f}'.replace('-', '−')
row = lambda o: np.array([4.] * 5 + [o])
H = -(.25 * math.log(.25) + .75 * math.log(.75)); floor = math.log(2) + 5 * H
V = [2.0, 1.5, 1.375]
expect = [short(ln(row(10))[0], 3), short(ln(row(10))[5], 3), short(rms(row(10))[0], 3), short(rms(row(10))[5], 3), short(rms(row(100))[0], 3), short(rms(row(100))[5], 3),
          '[4, 1, 1]', '[4, 1.5, .5]', '1.92 × 10⁻⁷', '2.56 × 10⁻⁷', '[.0453, −.0339]', '[.00453, −.00339]',
          '84,048', '83,712', short(H, 6), short(floor, 6), short(floor / 14, 4), '1.375', '4/3', '24 steps']
x = np.array([2., -1, 3]); up = np.array([[1, 0], [0, 1], [-1, 1.]]); down = np.array([[0, 1, -1], [2, 0, 1.]])
assert (np.maximum(x @ up + [2, 0], 0) @ down == [4, 1, 1]).all() and (np.maximum(x @ up + [2.5, 0], 0) @ down == [4, 1.5, .5]).all()
v = 4
for target in V: v = v / 4 + 1; assert v == target
for text in expect: assert text in practice, text
setups = ['two hands', 'hand tag', 'last stored row', 'parallel block needs', 'standing out', '√(d', 'output.square()', '3/4', 'coin', '−x/2', '24 steps', 'silent']
distinctive = [t for t in expect if t not in ('4/3',) and len(t) > 4]
# A match must not continue as a longer word or number (“coincide”, −.447211).
leaks = [t for t in distinctive + setups if re.search(re.escape(t) + r'(?![a-z0-9])', other)]
print('answers found in the practice section:', len(expect)); print('answers or setups found elsewhere:', leaks)

# Labs that print normalized rows or gradients: compare printed values (3 decimals) with the answers.
steps = lambda a, b, s: np.round(np.arange(a, b + s / 2, s), 10)
targets = {round(abs(float(ln(row(10))[5])), 3), round(float(rms(row(100))[5]), 3), round(float(rms(row(100))[0]), 3)}
hits = set()
for first, scale, offset in itertools.product(steps(-4, 8, .25), steps(-1, 2, .1), steps(-6, 6, .25)):
    values = scale * np.array([first, 2, 5, 8]) + offset
    out = np.round(ln(values), 3).tolist()
    if abs(max(out, key=abs)) in targets: hits.add(('normalization lab', max(out, key=abs)))
print('LayerNorm outputs of the normalization lab that match practice 1:', sorted(hits))
