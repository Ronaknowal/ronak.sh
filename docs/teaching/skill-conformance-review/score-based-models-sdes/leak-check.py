"""Practice-leak check for the score-based models lesson.

Searches every practice answer and distinctive setup phrase in (1) the rendered lesson text
outside the practice section, with drawing labels and descriptions, (2) every lab readout and
drawing label over all swept lab states, and (3) every file in public/learn-code/score-sde/.

python -B leak-check.py <body.txt> <readouts.txt> [more readouts ...]
"""
import pathlib
import re
import sys

ANSWERS = {
    1: ['0.9693', '0.0707', '0.141', 'N(2, 0.5', 'N(2, 0.5', 'η = 0.02', 'z = −0.5'],
    2: ['−5.2', '-5.2', '0.671', '0.302', '0.027', '−0.103', '-0.103', '0.774', 'x̃ = 0.8', '1.5 and'],
    3: ['0.832', '0.6597', '0.7515', '5.05', '2.525', 'rising linearly from 0.1 to 10', 'β_max = 10'],
    4: ['0.3399', '2.942', '3.454', '0.1016', '0.186', '0.0508', 'N(1, 0.3', 'σ_max = 10', 'σₘₐₓ = 10'],
    5: ['0.00524', '0.00131', 'average length 8', 'length 25'],
    6: ['model.eps', 'β(999)', '19880', 'enumerate(scheduler.timesteps)'],
    7: ['SubVP', '(0.1t)'],
    8: ['4.2499', '1.2369', '−1.8224', '-1.8224', '1.4166', '−0.4058', '-0.4058', '16.9996', 'x(0) = 0.3'],
}

body = pathlib.Path(sys.argv[1]).read_text(encoding='utf8')
start, end = body.find('12. Practice'), body.find('Further learning', body.find('12. Practice'))
outside = body[:start] + body[end:]
sources = {'body outside practice': outside}
for f in sys.argv[2:]:
    sources[pathlib.Path(f).name] = pathlib.Path(f).read_text(encoding='utf8')
root = pathlib.Path(__file__).resolve().parents[4] / 'public' / 'learn-code' / 'score-sde'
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
