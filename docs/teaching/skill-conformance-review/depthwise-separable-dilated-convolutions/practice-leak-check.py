"""Recompute every practice answer and check that none is printed outside the practice section.

Run from the repository root:
  python -B docs/teaching/skill-conformance-review/depthwise-separable-dilated-convolutions/practice-leak-check.py
Checks: (1) every practice answer recomputes; (2) no answer number or phrase appears in the lesson
body before section 8, in any lab or drawing file (drawing labels count as body text), in the data
module, or in the public programmes and their outputs; (3) the programme result file stores no
practice key; (4) no reachable state of the lanes lab or the serial-coverage lab shows a practice
answer; (5) no single-backslash TeX escape survives in a JS string (\\t, \\r, \\f, \\b, \\v, \\n before
a letter would become a control character and render as "imes", "m{" or "rac").
"""
import itertools, json, pathlib, re, sys

ROOT = pathlib.Path.cwd()
TOPIC = ROOT / 'src/learn/data/topics/depthwise-separable-dilated-convolutions.jsx'
CODE = ROOT / 'public/learn-code/depthwise-separable-dilated-convolutions'
LABDIR = ROOT / 'src/learn/components/lesson-labs'
DRAWN = [LABDIR / name for name in ('DepthwiseConvolutionLabs.jsx', 'DepthwiseDrawings.jsx', 'DepthwiseFlowFigures.jsx')]
DATA = ROOT / 'src/learn/data/depthwise-convolution-models.js'
FAIL = []
def check(name, ok):
    print(('ok   ' if ok else 'FAIL ') + name)
    if not ok: FAIL.append(name)

def reach(rates, taps=(-1, 0, 1)):
    sites = {0}
    for d in rates:
        sites = {s + t * d for s in sites for t in taps}
    return sites

def forward(inputs, filters, mixing):
    filtered = [[sum(w * row[p + t] for t, w in enumerate(filters[c])) for p in (0, 1)] for c, row in enumerate(inputs)]
    return filtered, [sum(filtered[c][p] * mixing[c] for c in range(len(inputs))) for p in (0, 1)]

# (1) Practice answers
# Practice 1
filtered, out = forward([[2, 1, 0], [1, 3, 2]], [[1, 2], [-1, 1]], [0.5, 2])
check('p1 filtered', filtered == [[4, 1], [2, -1]])
check('p1 outputs', out == [6, -1.5])
_, out2 = forward([[2, 1, 4], [1, 3, 2]], [[1, 2], [-1, 1]], [0.5, 2])
check('p1 edit', out2 == [6, 2.5])
# Practice 2
check('p2', (9 * 16 * 24, 16 * 2 * (9 + 24)) == (3456, 1056))
# Practice 3
s37 = reach([3, 7])
check('p3 set', sorted(s37) == [-10, -7, -4, -3, 0, 3, 4, 7, 10])
holes = sorted(set(range(-10, 11)) - s37)
check('p3 holes', holes == [-9, -8, -6, -5, -2, -1, 1, 2, 5, 6, 8, 9] and len(holes) == 12)
check('p3 order', reach([7, 3]) == s37)
check('p3 repair', reach([1, 3, 7]) == set(range(-11, 12)))
check('p3 repair unique', [d for d in range(1, 30) if reach([d, 3, 7]) == set(range(-11, 12))] == [1])
# Practice 4
def field(layers, r=3, j=1):
    out = []
    for k, d, s in layers:
        r, j = r + (k - 1) * d * j, s * j
        out.append((r, j))
    return out
P, Q = (3, 1, 2), (3, 2, 1)
check('p4 P then Q', field([P, Q]) == [(5, 2), (13, 2)])
check('p4 Q then P', field([Q, P]) == [(7, 1), (9, 2)])
# Practice 6
order = [c for col in range(4) for c in [row * 4 + col for row in range(3)]]
check('p6 order', order == [0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11])
groups = [order[i:i + 4] for i in (0, 4, 8)]
check('p6 every group mixes all', all({c // 4 for c in g} == {0, 1, 2} for g in groups))
# Practice 7: five-tap greedy schedule
S, rates = 0, []
for _ in range(3):
    d = 2 * S + 1; rates.append(d); S += 2 * d
five = reach(rates, taps=(-2, -1, 0, 1, 2))
check('p7 rates', rates == [1, 5, 25] and S == 62 and five == set(range(-62, 63)) and len(five) == 5 ** 3)
outside = [p for p in range(32) if all(not 0 <= p + o < 32 for o in (-50, -25, 25, 50))]
check('p7 positions with all outer taps outside', len(outside) == 18)
# Practice 8: 48 -> 48, 3x3, groups 1, 8, 48
counts = [9 * (48 // g) * 48 for g in (1, 8, 48)]
check('p8 weights', counts == [20736, 2592, 432])
check('p8 reads', [48 // g for g in (1, 8, 48)] == [48, 6, 1])
# Practice 9
check('p9', (96 * 96, 96 * 12, 9 * 96) == (9216, 1152, 864))
# Practice 10: 17x17 map, rate 12 at centre index 8
taps = [8 + t * 12 for t in (-1, 0, 1)]
inside = sum(0 <= a <= 16 and 0 <= b <= 16 for a in taps for b in taps)
check('p10 rate 12', inside == 1 and (257 - 1) // 16 + 1 == 17)
check('p10 largest rate', max(r for r in range(1, 17) if 8 + r <= 16) == 8)

# (2) answer numbers and phrases outside the practice section
text = TOPIC.read_text(encoding='utf-8')
start = text.index('<section className="lesson-ending lesson-ending--practice"')
end = text.index('9. Readiness and the next design question', start)
body = text[:start] + text[end:]
learner = {'topic body': body, DATA.name: DATA.read_text(encoding='utf-8')}
for path in DRAWN:
    learner[path.name] = path.read_text(encoding='utf-8')
for path in sorted(CODE.iterdir()):
    if path.suffix in ('.py', '.md', '.json'):
        learner[path.name] = path.read_text(encoding='utf-8')
numbers = ['3456', '3,456', '1056', '1,056', '20736', '20,736', '2592', '2,592', '432', '9216', '9,216', '1152', '1,152', '864']
for number in numbers:
    pattern = re.compile(r'(?<![\d.,])' + re.escape(number) + r'(?![\d,]|\.\d)')
    hits = [name for name, t in learner.items() if pattern.search(t)]
    check(f'number absent: {number}', not hits)
    if hits: print('     in', hits)
phrases = ['3 and 7', '−10, −7', '-10, -7', '−11 to 11', 'rates 1, 5, 25', '1, 5, 25', '5^3', '0, 4, 8, 1', 'groups of four',
           'width 3 and jump 1', 'width 13', 'r=13', 'rates 1, 3, 9', '1,3,9,27', 'fine-tune the compressed', 'Neither experiment',
           '48 channels', '48 → 48', 'groups 1, 8', '6,-1.5', '6, -1.5', '6, −1.5', '257 × 257', '17 × 17', '1 of 9', 'separable pair using multiplier',
           '16 inputs and 24 outputs', 'hard_swish_neg2', '19/4', '"practice"']
for phrase in phrases:
    hits = [name for name, t in learner.items() if phrase in t]
    check(f'phrase absent: {phrase!r}', not hits)
    if hits: print('     in', hits)

# (3) programme result file stores no practice key
results = json.loads((CODE / 'direct-loop-reference-results.json').read_text(encoding='utf-8'))
def keys(node):
    if isinstance(node, dict):
        for k, v in node.items():
            yield k; yield from keys(v)
    elif isinstance(node, list):
        for v in node: yield from keys(v)
check('result file has no practice key', not any('practice' in k.lower() for k in keys(results)))
check('programme has no practice code', 'practice' not in (CODE / 'direct-loop-reference.py').read_text(encoding='utf-8').lower())

# (4) reachable lab states
lab = learner['DepthwiseConvolutionLabs.jsx']
check('lanes lab ranges', 'min={-4} max={8} step={1}' in lab and 'min={-3} max={3} step={0.5}' in lab)
fixture_inputs, fixture_filters = [1, 2, 3], [[1, -1], [.5, 1]]
lane_values = set()
for first_b in range(-4, 9):
    for half in range(-6, 7):
        f_, o_ = forward([fixture_inputs, [first_b, 0, 1]], fixture_filters, [2, half / 2])
        lane_values.add((tuple(f_[0]), tuple(f_[1]), tuple(o_)))
check('lanes lab never shows practice 1 outputs', not any(o in ((6, -1.5), (6, 2.5)) for _, _, o in lane_values))
check('lanes lab never shows practice 1 filtered pair', not any((a, b) == ((4, 1), (2, -1)) for a, b, _ in lane_values))
check('coverage lab max rate 6', re.search(r'Layer \$\{index \+ 1\} dilation.*?max=\{6\}', lab) is not None)
shown = set()
for triple in itertools.product(range(1, 7), repeat=3):
    for n in (1, 2, 3):
        shown.add(frozenset(reach(triple[:n])))
check('coverage lab never shows rates 3 and 7', frozenset(s37) not in shown)
check('coverage lab never shows -11..11', frozenset(range(-11, 12)) not in shown)
check('boundary lab map is 8 x 8 (rows and columns 0..7)', lab.count('min={0} max={7} step={1}') >= 2)

# (5) TeX escapes in JS strings
for name, source in [('topic', text)] + [(p.name, p.read_text(encoding='utf-8')) for p in DRAWN]:
    bad = [m.group(0) for m in re.finditer(r'(?<!\\)(?:\\\\)*\\([trfbvn])(?=[a-zA-Z{])', source)
           if m.group(1) != 'n' or re.match(r'(?:\\\\)*\\n(?:abla|eq|ot|u\b)', m.group(0) + source[m.end():m.end() + 4])]
    check(f'no single-backslash TeX escape in {name}', not bad)
    controls = [c for c in source if ord(c) < 32 and c not in '\n\r\t']
    check(f'no control bytes in {name}', not controls)

print('FAILURES', len(FAIL))
sys.exit(1 if FAIL else 0)
