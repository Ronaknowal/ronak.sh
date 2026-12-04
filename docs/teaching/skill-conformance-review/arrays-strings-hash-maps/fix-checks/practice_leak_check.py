"""Section 14 practice: recompute every answer and check that no task is a reachable lab state.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/arrays-strings-hash-maps/fix-checks/practice_leak_check.py
Writes practice-leak-check.json beside this script and exits non-zero on any failure.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[5]
HERE = pathlib.Path(__file__).resolve().parent
TOPIC = ROOT / 'src/learn/data/topics/arrays-strings-hash-maps.jsx'
LABS = ROOT / 'src/learn/components/lesson-labs/BitwiseFoundationsLabs.jsx'
ARRAY_LABS = ROOT / 'src/learn/components/lesson-labs/ArrayMapFoundationsLabs.jsx'
FIGURES = ROOT / 'src/learn/components/lesson-labs/ArrayMapFigures.jsx'
MODELS = ROOT / 'src/learn/data/bitwise-foundations-models.js'
EXAMPLES = [ROOT / 'src/learn/data/array-map-foundations-examples.js', ROOT / 'src/learn/data/bitwise-foundations-examples.js']
failures, results = [], {}


def check(name, condition, detail=''):
    results[name] = {'ok': bool(condition), 'detail': detail}
    if not condition:
        failures.append(name)


# 1. Recompute the answers independently.
def booking(hours):
    return sum(1 << (h - 8) for h in hours)


def hours_of(mask):
    return [i + 8 for i in range(10) if mask >> i & 1]


a, b, full = booking([9, 12, 13, 17]), booking([8, 12, 15, 17]), (1 << 10) - 1
bad = sum(1 << h for h in [9, 12, 13, 17])
check('booking', (a, b, a & b, hours_of(a & b), a & ~b, hours_of(a & ~b), a | b, (~(a | b)) & full, hours_of((~(a | b)) & full), bad, (~bad) & full)
      == (562, 657, 528, [12, 17], 34, [9, 13], 691, 332, [10, 11, 14, 16], 143872, 511))
word = 0xC667
field = (word >> 4) & 0b111111
signed = field - 64 if field & 32 else field
check('packet', (word, field, signed, signed >> 3, (signed >> 3) & 63, field >> 3, word >> 4) == (0b1100011001100111, 38, -26, -4, 60, 4, 3174))
stream = [261, 18, 261, 9, 18, 261, 18]
fold = 0
for event in stream:
    fold ^= event
counts = [sum(e >> bit & 1 for e in stream) for bit in range(9)]
mod3 = sum((c % 3) << bit for bit, c in enumerate(counts))
zero_case = sum((sum(e >> bit & 1 for e in [261, 261, 0, 261]) % 3) << bit for bit in range(10))
check('parity', (fold, bin(fold), counts, mod3, zero_case) == (286, '0b100011110', [4, 3, 3, 1, 3, 0, 0, 0, 3], 9, 0))
docs = ["green owl", "green fox", "owl fox", "green owl fox"]
post = {}
for i, text in enumerate(docs):
    for w in text.split():
        post[w] = post.get(w, 0) | 1 << i
g, o, f = post['green'], post['owl'], post['fox']
check('bitmap', (g, o, f, g & o, g ^ o, g & o & f, 8 & -8, 9 & -9, o | 16, (o | 16) & g) == (11, 13, 14, 9, 6, 8, 8, 1, 29, 9))

# 2. Lab reach: read the control ranges from the lab source.
labs = LABS.read_text(encoding='utf-8')
packed = labs[labs.index('export function PackedSetLab'):labs.index('function ShiftDrawing')]
packed_widths = sorted(int(v) for v in re.findall(r'<option value="(\d+)">\d+ members', packed))
word_lab = labs[labs.index('export function WordInterpretationLab'):labs.index('const parityPresets')]
word_widths = sorted(int(v) for v in re.findall(r'<option value="(\d+)">\d+ bits', word_lab))
models = MODELS.read_text(encoding='utf-8')
max_events = int(re.search(r'values\.length > (\d+)', models).group(1))
results['lab ranges'] = {'packed-set widths': packed_widths, 'word widths': word_widths, 'parity max events': max_events, 'parity byte width': 8}
check('booking universe outside PackedSetLab', 10 > max(packed_widths), f'universe 10 vs widths {packed_widths}')
check('packet widths outside WordInterpretationLab', 6 not in word_widths and 16 > max(word_widths), f'field 6 and word 16 vs {word_widths}')
check('parity stream outside XorParityLab', max(stream) > 255 and 7 <= max_events, 'value 261 exceeds the 0–255 input range')
check('parity task asks for a method no lab computes', 'mod' not in labs.lower() or 'modulo 3' not in labs)

# 3. Leaks: distinctive answers and setup phrases outside section 14.
topic = TOPIC.read_text(encoding='utf-8')
start = topic.index('<H2>14. Practice a changed representation contract</H2>')
end = topic.index('<Checkpoint prompt="Before choosing a mask')
body = topic[:start] + topic[end:]
other = '\n'.join(p.read_text(encoding='utf-8') for p in [LABS, ARRAY_LABS, FIGURES, MODELS, *EXAMPLES])
tokens = ['562', '657', '528', '691', '332', '143872', '0xC667', 'C667', '3174', '−26', '-26', '286', '261', '100011110', '111100',
          'bench', 'booking', 'packet', 'three times except one', 'modulo 3', 'green owl', 'x & -x == x', '11101']
def found(token, text):
    return re.search(r'(?<![\w.])' + re.escape(token) + r'(?![\w])', text) is not None


hits = {t: [where for where, text in [('topic outside §14', body), ('labs, figures, models, programmes', other)] if found(t, text)] for t in tokens}
leaks = {t: w for t, w in hits.items() if w}
check('no answer or setup phrase outside §14', not leaks, json.dumps(leaks, ensure_ascii=False))

(HERE / 'practice-leak-check.json').write_text(json.dumps({'failures': failures, 'results': results}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('FAIL' if failures else 'PASS', failures)
sys.exit(1 if failures else 0)
