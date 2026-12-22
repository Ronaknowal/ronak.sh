"""Practice-leak check for the flow-matching lesson.

Searches every practice answer and distinctive setup phrase in (1) the rendered lesson text
outside the practice section, with drawing labels and descriptions, (2) every lab readout and
drawing label over all swept lab states, and (3) every file in public/learn-code/flow-matching/.
Also counts the digit-label agreements quoted in section 8 from the saved JSON.

python -B leak-check.py <body.txt> <readouts.txt> [more readouts ...]
"""
import json
import pathlib
import re
import sys

ANSWERS = {
    1: ['0.64', '0.65', '0.16', '−0.08', '-0.08', '−1.6', '-1.6', 'z = 1.2', 'x = −0.4', 'σ = 0.65', 'σ = 0.2'],
    2: ['1.333', '−2.833', '-2.833', '0.572', '0.204', '0.496', '0.301', '0.411', '0.607', '−1.5, 0.5', '2.0'],
    3: ['1.31', '1.26', '1.28', '0.05', '0.02'],
    4: ['25%', 'near −2', 'near 2'],
    5: ['−1.5', '1.1', '0.6', '0.5'],
    6: ['t / 1000', '1 - t / 1000', '-model('],
    7: ['noise floor'],
    8: ['3 + 0.5z', 'N(3', '0.559', '2.059', '2.25', '10.25', '9.25', '(1 − 0.5t)'],
}
STRICT = {1: ['0.64', '0.65', '0.16', '−0.08', 'z = 1.2', 't = 0.35'], 4: ['1.97', '−1.8', '18%', '0.25 and 0.75'], 2: ['0.572', '−2.833', '1.333'], 3: ['1.26', '1.28', '1.31'],
          5: ['−1.5'], 6: ['1 - t / 1000', '-model('], 8: ['3 + 0.5z', '2.059', '10.25', '9.25', '0.559']}

body = pathlib.Path(sys.argv[1]).read_text(encoding='utf8')
start = body.find('11. Practice')
end = body.find('Further learning', start)
outside = body[:start] + body[end:]
sources = {'body outside practice': outside}
for f in sys.argv[2:]:
    sources[pathlib.Path(f).name] = pathlib.Path(f).read_text(encoding='utf8')
root = pathlib.Path(__file__).resolve().parents[4] / 'public' / 'learn-code' / 'flow-matching'
for f in sorted(root.iterdir()):
    if f.suffix != '.json':
        sources['public/' + f.name] = f.read_text(encoding='utf8', errors='replace')

hits = 0
for task, needles in STRICT.items():
    for needle in needles:
        pattern = re.escape(needle)
        if re.match(r'[−\-]?\d', needle):
            pattern = r'(?<![\d.])' + pattern + r'(?!\d)'
        for name, text in sources.items():
            for m in re.finditer(pattern, text):
                hits += 1
                context = text[max(0, m.start() - 50):m.end() + 50].replace('\n', ' ')
                print(f'practice {task}: "{needle}" in {name}: ...{context}...')
print(f'{hits} matches to judge (strict answer list)')

d = json.loads((root / 'digits-fm-samples.json').read_text())
a, b, c = d['1-rectified']['4']['labels'], d['1-rectified']['100']['labels'], d['2-rectified']['1']['labels']
print('1-rectified 4 vs 100 steps, same label:', sum(x == y for x, y in zip(a, b)), 'of 24')
print('2-rectified 1 step vs 1-rectified 100 steps, same label:', sum(x == y for x, y in zip(c, b)), 'of 24')
for flow in d:
    for n in d[flow]:
        print(flow, n, 'sure of 24:', sum(p > 0.9 for p in d[flow][n]['sure']))
