"""Practice-leak check for the diffusion alignment lesson. Searches every practice answer in the
rendered text outside the practice section, the lab readouts and drawing labels of all swept states,
and every text file in public/learn-code/diffusion-alignment/.

python -B leak-check.py <body.txt> <readouts.txt> [more readouts ...]
"""
import pathlib
import re
import sys

ANSWERS = {
    1: ['0.325', '0.322', '0.353', '1.028', '1.5383', '0.0835', '0.4946'],
    2: ['1.68', '3.68', '0.757', '0.372', '20.09'],
    3: ['0.625', '0.0625', '1.60', '1.25', '0.156', '0.469'],
    4: ['0.377', '0.78', '14.0', '19.0'],
    5: ['47%', '0.025', '188', '42% to 52%'],
    6: ['barcode', 'sharpness model'],
    7: ['28.59', '12.82', '11.04', '1.51', '0.631', '148', '3.95'],
}
body = pathlib.Path(sys.argv[1]).read_text(encoding='utf8')
start = body.find('11. Practice')
end = body.find('Further learning', start)
assert 0 < start < end
sources = {'body outside practice': body[:start] + body[end:]}
for f in sys.argv[2:]:
    sources[pathlib.Path(f).name] = pathlib.Path(f).read_text(encoding='utf8')
root = pathlib.Path(__file__).resolve().parents[4] / 'public' / 'learn-code' / 'diffusion-alignment'
for f in sorted(root.iterdir()):
    if f.suffix in ('.py', '.txt', '.md'):
        sources['public/' + f.name] = f.read_text(encoding='utf8')
hits = 0
for task, needles in ANSWERS.items():
    for needle in needles:
        pattern = re.escape(needle)
        if re.match(r'\d', needle):
            pattern = r'(?<![\d.])' + pattern + r'(?!\d)'
        for name, text in sources.items():
            found = list(re.finditer(pattern, text))
            hits += len(found)
            if found:
                m = found[0]
                print(f'practice {task}: "{needle}" x{len(found)} in {name}: ...{text[max(0, m.start() - 45):m.end() + 45]!r}')
print(f'{hits} matches to judge')
