"""Do answers of the practice tasks stand in the text before the practice, in shipped files, labs or drawings? python -B check_leaks.py"""
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[4]
page = (ROOT / 'src/learn/data/topics/belief-rl.jsx').read_text(encoding='utf-8')
body = page[:page.index('data-lesson-ending="practice"')] + page[page.index('data-lesson-ending="further-learning"'):]
code, labs = ROOT / 'public/learn-code/belief-rl', ROOT / 'src/learn/components/lesson-labs/belief-rl-reading-flow'
texts = {'page without practice': body, **{p.name: p.read_text(encoding='utf-8') for p in [*code.glob('*.py'), *code.glob('*.md'), *code.glob('*.stdout.txt'), *labs.glob('*')]}}
answers = {'1': [r'0\.714', r'0\.286', r'\b2\.28\b', r'\b4\.6\b'], '2': [r'\b27 ', r'two doors', r'Only two'], '3': [r'\b3\.2\b', r'\b4\.8\b', r'\b1\.2\b'], '4': ['switch', 'vestry', 'bell-ringer'], '5': ['caretaker', r'0\.692', r'0\.953'], '6': ['strangely', 'Two faults', 'count how often'], '7': ['2,310', 'made-up report', 'delivery robot'], '8': [r'3 in 13', r'0\.23\b', r'0\.3 / 1\.3']}
found = 0
for task, patterns in answers.items():
    for pat in patterns:
        for name, text in texts.items():
            for m in re.finditer(pat, text):
                found += 1
                print(f'task {task}: {pat!r} in {name}: …{text[max(0, m.start() - 40):m.end() + 40]!r}')
print(len(texts), 'texts,', found, 'places to look at')
