"""Do answers of the practice tasks stand in the text before the practice, in shipped files, labs or drawings? python -B check_leaks.py"""
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[4]
page = (ROOT / 'src/learn/data/topics/meta-rl.jsx').read_text(encoding='utf-8')
body = page[:page.index('data-lesson-ending="practice"')] + page[page.index('data-lesson-ending="further-learning"'):]
code, labs = ROOT / 'public/learn-code/meta-rl', ROOT / 'src/learn/components/lesson-labs/meta-rl-reading-flow'
texts = {'page without practice': body, **{p.name: p.read_text(encoding='utf-8') for p in [*code.glob('*.py'), *code.glob('*.md'), *code.glob('*.stdout.txt'), *labs.glob('*')]}}
answers = {'1': ['fuse', 'porter', r'\b1\.8 '], '2': [r'0\.652', r'0\.254', r'0\.295', r'0\.515', r'drawers'], '3': [r'0\.625', r'0\.375', 'grab'], '4': ['Learner A', r'\b43\b'], '5': ['motor', 'vacuum'], '6': [r'2\.5 mornings', r'3\.33', 'two mornings instead', 'six equal'], '7': ['sideways', 'drawer of'], '8': ['warehouse', 'snow']}
found = 0
for task, patterns in answers.items():
    for pat in patterns:
        for name, text in texts.items():
            for m in re.finditer(pat, text):
                found += 1
                print(f'task {task}: {pat!r} in {name}: …{text[max(0, m.start() - 40):m.end() + 40]!r}')
print(len(texts), 'texts,', found, 'places to look at')
