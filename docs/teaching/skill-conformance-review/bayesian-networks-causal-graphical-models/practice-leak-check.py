"""Practice-leak check for the Bayesian-networks lesson.

Usage: python -B practice-leak-check.py <body.txt> <sweep.json> [<sweep.json> ...]

<body.txt> is the rendered lesson text with the practice section removed; each
<sweep.json> holds the text of every figure and lab in every state a browser
sweep reached (default, every evidence setting, every path graph / endpoint /
observation set, every blanket focus, every specimen and measurement subset,
both adjustment graphs and sets, and the intervention sliders on a 5 x 5 grid).
Each practice answer or distinctive setup phrase must appear in none of them
(matched as a whole word or number, so "neighbouring" or "0.1413" do not count).
"""
import json
import re
import sys

PHRASES = {
    1: ['neighbour', 'N=0', 'N = 0', 'third caller'],
    2: ['D–F', 'F–G', 'G–H', 'H–K', 'two colliders', 'Two colliders'],
    3: ['17 free', '47 free', 'F_4', 'F4'],
    4: ['0.654867', '0.296/0.452'],
    5: ['S → T', 'S→T', 'T–S–Y', 'T–S', 'decides directly who is offered'],
    6: ['0.570675', '0.693147', '.95, .95, .2'],
    7: ['0.095', '0.1175', '0.0775', '.1175', '.0775', '.14', '0.14'],
    8: ['0.2,0.25,0.4,0.15', '[0.2,0.25,0.4,0.15]'],
    10: ['X=1,Y=0'],
}

body = open(sys.argv[1], encoding='utf-8').read()
lab_texts = []
for name in sys.argv[2:]:
    lab_texts += [t.split('\u0001', 1)[1] for t in json.load(open(name, encoding='utf-8'))['texts']]
corpus = [('body', body)] + [('lab state', t) for t in lab_texts]
found = []
for task, phrases in PHRASES.items():
    for phrase in phrases:
        for where, text in corpus:
            match = re.search(r'(?<![\w.])' + re.escape(phrase) + r'(?![\w])', text)
            if match:
                i = match.start()
                found.append({'practice': task, 'phrase': phrase, 'where': where,
                              'context': text[max(0, i - 60):i + 60].replace('\n', ' ')})
                break
print(json.dumps({'lab_states': len(lab_texts), 'hits': found}, indent=1, ensure_ascii=False))
