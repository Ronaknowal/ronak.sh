"""Search the page (outside the practice solutions and hints), the drawings, the shipped program outputs and every
reachable lab state for each practice answer. Usage: python check_leaks.py   (writes nothing)."""
import json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.abspath(os.path.join(here, '..', '..', '..', '..'))
src = open(os.path.join(repo, 'src/learn/data/topics/memory-models.jsx'), encoding='utf-8').read()
body = re.sub(r'<details>.*?</details>', ' ', src, flags=re.S)
body = body[:body.index('data-lesson-ending="practice"')] + body[body.index('data-lesson-ending="further-learning"'):]
draw = ''.join(open(os.path.join(repo, 'src/learn/components/lesson-labs/memory-models-reading-flow', f), encoding='utf-8').read()
               for f in ('MemDrawings.jsx', 'MemFigures.jsx', 'MemLabs.jsx'))
outs = open(os.path.join(repo, 'public/learn-code/memory-models/judge.stdout.txt'), encoding='utf-8').read()
res = json.load(open(os.path.join(repo, 'public/learn-code/memory-models/finals.json')))
lab = res['finals-eplab']
lab_numbers = {f'{v:.2f}' for st in lab for a in st['arms'].values() for k, v in a.items() if isinstance(v, float)}
lab_numbers |= {f'{100 * v:.0f} %' for st in lab for a in st['arms'].values() for k, v in a.items() if k == 'identity'}
answers = {
    'P1 silent rates 5.5 / 11.7 / 20.1': ['11.7', '20.1', '5.5 Hz'], 'P1 shares 83 / 87 / 93': ['83, 87', '87 and 93'],
    'P1 three items in order of recency': ['ordered by recency', 'three items'],
    'P2 1.36 s, 0.88 s': ['1.36 s', '0.88 s', '1.364', '0.879', '1.36', '0.88 '], 'P4 0.36 (0.359)': ['0.359', '0.36'],
    'P5 3.25': ['3.25'], 'P6 fish soup, 55 epochs, nothing broken': ['fish soup', '55 epochs'],
}
bad = 0
for name, keys in answers.items():
    hits = []
    for k in keys:
        for where, text in (('page body', body), ('drawings and labs', draw), ('judge output', outs)):
            if k in text:
                hits.append(f'{k!r} in {where}')
        if k in lab_numbers:
            hits.append(f'{k!r} in a recall-lab state (a different quantity: identity, overlap or blend)')
    print(('PASS ' if not hits else 'CHECK ') + name + ('' if not hits else ': ' + '; '.join(hits)))
    bad += len([h for h in hits if 'recall-lab' not in h])
print('no leak in page, drawings or outputs' if not bad else f'{bad} hits to inspect')
