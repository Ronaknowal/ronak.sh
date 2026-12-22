"""Practice-leak check for the consistency-models lesson.

Searches every practice answer and distinctive setup phrase in (1) the rendered lesson text
outside the practice section, with drawing labels and descriptions, (2) every lab readout and
drawing label over all swept lab states, and (3) every file in public/learn-code/consistency/.

python -B leak-check.py <body.txt> <readouts.txt> [more readouts ...]
"""
import pathlib
import re
import sys

ANSWERS = {
    1: ['0.8644', '0.1838', '0.8257', '0.0385', '0.4899', '1.2 for the input', 'σ = 2.5', '0.628', '0.63', '0.39'],
    2: ['0.9832', '−0.7458', '-0.7458', '−1.2542', '-1.2542', '−1.2549', '-1.2549', '0.77569', '0.77563', '0.00007', '0.791', '0.016', 'N(1, 0.3'],
    3: ['0.651', '0.349', '0.303', '0.239', 'e^{-1.125}', 'x = 0.2', 'two points, −1 and 1'],
    4: ['1.1463', '0.3463', '0.7704', 'τ = 0.8'],
    5: ['0.33', '0.061', '0.058', '0.087', '0.039', '10,000 steps'],
    6: ['0.4537', '0.4500', 'x = 96', 'model.net', 'grey'],
    7: ['pseudo-Huber'],
    8: ['75.52', '0.99723', '0.99861', '22,797', '22797', 'μ₀ = 0.9'],
}

body = pathlib.Path(sys.argv[1]).read_text(encoding='utf8')
start, end = body.find('12. Practice'), body.find('Further learning', body.find('12. Practice'))
outside = body[:start] + body[end:]
sources = {'body outside practice': outside}
for f in sys.argv[2:]:
    sources[pathlib.Path(f).name] = pathlib.Path(f).read_text(encoding='utf8')
root = pathlib.Path(__file__).resolve().parents[4] / 'public' / 'learn-code' / 'consistency'
for f in sorted(root.iterdir()):
    sources['public/' + f.name] = f.read_text(encoding='utf8', errors='replace')

hits = 0
for task, needles in ANSWERS.items():
    for needle in needles:
        pattern = re.escape(needle)
        if re.match(r'[−\-]?\d', needle):
            pattern = r'(?<![\d.])' + pattern + r'(?!\d)'
        for name, text in sources.items():
            for m in re.finditer(pattern, text):
                hits += 1
                context = text[max(0, m.start() - 50):m.end() + 50].replace('\n', ' ')
                print(f'practice {task}: "{needle}" in {name}: ...{context}...')
print(f'{hits} matches to judge')
