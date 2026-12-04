"""Check that the rewritten practice answers do not appear outside the practice section.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/gaussian-mixture-models-gmm-em-algorithm/practice_leak_check.py [rendered-body.txt]
The optional text file is the rendered page body with the practice section removed.
It scans the topic entry outside section 16, every lab source and model file, and every
program and printed output. It also records why no lab control range reaches each task.
"""
import glob, json, re, sys

TOPIC = 'src/learn/data/topics/gaussian-mixture-models-gmm-em-algorithm.jsx'
LABS = glob.glob('src/learn/components/lesson-labs/gaussian-mixture-reading-flow/*')
PROGRAMS = glob.glob('public/learn-code/gaussian-mixture-models-gmm-em-algorithm/**/*', recursive=True)

ANSWERS = {
    '1': ['2.217567', '.12951759', 'log(3/7)', 'cold or a warm source'],
    '2': ['2.4494897', 'readings 1, 4 and 6', '.5, .25 and .75', '7.5/1.5'],
    '5': ['highest validation mean log density is tied', 'tied K = 3 at', 'tied and spherical families'],
    '7': ['.97326115', '.99999983', '3.594534', 'centres sit at 1 and 5'],
    '8': ['.289050497', '.710949503', '.411676741', '3.267378765', '2.517378765', '(3, −2)', '(3,-2)'],
    '12': ['.099447399', '.146955174', '.30, .28', 'means −1 and 3', 'batch 5, 1, −3'],
    '13': ['2.380797', '1.619203', '1.179795', '1.117125', '.708152', '1.346001', '(−2, 1), (−1, −1)'],
}
REACH = {
    '1': 'Weighted-curve labs fix the means at −2 and +2 (D17, D22); the task uses means 1 and 4.',
    '2': 'No lab edits fractional shares; the effective-count drawings are fixed at .8/.4/.1 and the A–D rows.',
    '5': 'No lab selects among saved candidates. The grid table lists every candidate and its scores as data (for example the row tied K = 2); the answer is the selection rule applied to them, which the page never performs for this restriction.',
    '7': 'The distance lab fixes centres 0 and 3 with equal priors; the task uses centres 1 and 5 with priors .4/.6.',
    '8': 'The conditional labs fix the means at (0,0) and (2,4); the task uses (0,0) and (3,−2).',
    '12': 'The permutation lab fixes means ±2 and its own batches; the task uses means −1 and 3.',
    '13': 'The block-size lab uses the 64-row grid with three components; the task uses four new rows and two components.',
}

def variants(token):
    out = {token, token.replace('−', '-'), token.replace('-', '−')}
    if token.startswith('.'):
        out |= {'0' + v for v in list(out)}
    return out

def practice_cut(text):
    start = text.find('<H2>{"16. What can you now explain')
    return text[:start] if start >= 0 else text

sources = {TOPIC: practice_cut(open(TOPIC, encoding='utf-8').read())}
for path in LABS + PROGRAMS:
    try:
        sources[path] = open(path, encoding='utf-8').read()
    except (IsADirectoryError, UnicodeDecodeError, PermissionError):
        pass
if len(sys.argv) > 1:
    sources['rendered body'] = open(sys.argv[1], encoding='utf-8').read()

hits = []
for task, tokens in ANSWERS.items():
    for token in tokens:
        for variant in variants(token):
            for path, text in sources.items():
                if variant in text:
                    hits.append((task, variant, path))
result = {'tasks': list(ANSWERS), 'sources_scanned': len(sources), 'hits': hits, 'unreachable': REACH}
print(json.dumps(result, indent=1, ensure_ascii=False))
sys.exit(1 if hits else 0)
