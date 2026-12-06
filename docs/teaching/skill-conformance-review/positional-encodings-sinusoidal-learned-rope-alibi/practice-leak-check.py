"""Compare every practice answer with the lesson body, every swept lab state and the public files.

python practice-leak-check.py <page-text.txt> <sweep.json> ...   (both written by the browser sweep)
"""
import json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ANSWERS = {
    1: ['t // 2', 'A0 B0', 'playlist'],
    2: ['1.9778', '1.978', '0.0022', '0.00215', 'exactly against'],
    3: ['51.2', '0.60625', '0.5454', '0.545', '1/64 for'],
    4: ['1.086', '1.7615', '1.761', '1.1065', '1.106', '0.2624', '0.262'],
    5: ['jeweller', 'ring distance', 'min(|i', 'clockwise step'],
    6: ['511.67', '511.6667', '6434', '6433.98', '1/1024', '0.0796'],
    7: ['3840', '36000', '0.625'],
    8: ['0.2618', '0.00873', '0.5236', '0.524', '0.00436', '0.000145'],
}
page = Path(sys.argv[1]).read_text(encoding='utf-8').replace('−', '-')
body = page[:page.rindex('10. Practice')] + page[page.rindex('What comes next?'):]
sources = {'body': body}
for name in sys.argv[2:]:
    for lab in json.loads(Path(name).read_text(encoding='utf-8')):
        sources[f"{Path(name).stem}:{lab['id']}"] = '\n'.join(lab['texts']).replace('−', '-')
folder = Path(__file__).resolve().parents[4] / 'public/learn-code/positional-encodings-sinusoidal-learned-rope-alibi'
for f in folder.iterdir():
    if f.suffix in ('.py', '.md') or f.name == 'position-formula-results.json':
        sources[f.name] = f.read_text(encoding='utf-8')
found = 0
for number, answers in ANSWERS.items():
    for answer in answers:
        pattern = re.escape(answer) if not answer[0].isdigit() else r'(?<![\d.])' + re.escape(answer) + r'(?!\d)'
        for name, text in sources.items():
            for match in list(re.finditer(pattern, text))[:2]:
                found += 1
                print(number, repr(answer), name, '|', text[max(0, match.start() - 50):match.end() + 30].replace('\n', ' '))
print('sources', len(sources), 'matches', found)
