"""Practice-leak check for the Naive Bayes lesson (run with python -B from the repository root).

For the practice tasks rewritten in the 2026-11-28 correction round, search each task's
answers and distinctive setup phrases in everything a learner can read before practice:
the lesson body, every topic drawing/lab source file (labels, captions, fixed values) and
every displayed programme and recorded output. Also confirm that the lab controls which
could otherwise reproduce a task reject its inputs (range checks read from the sources).
"""
import pathlib, re, sys

ROOT = pathlib.Path('.')
topic = (ROOT / 'src/learn/data/topics/naive-bayes-probabilistic-classifiers.jsx').read_text(encoding='utf-8')
practice_start = topic.index('data-lesson-ending="practice"')
body = topic[:practice_start]
labs = {p.name: p.read_text(encoding='utf-8') for p in (ROOT / 'src/learn/components/lesson-labs').glob('NaiveBayesReadingFlow*.jsx')}
data = {p.name: p.read_text(encoding='utf-8') for p in (ROOT / 'src/learn/data').glob('naive-bayes-reading-flow*.js')}
programs = {p.name: p.read_text(encoding='utf-8', errors='replace') for p in (ROOT / 'public/learn-code/naive-bayes-probabilistic-classifiers').glob('*')
            if p.suffix in ('.py', '.json', '.md')}
sources = {'topic body': body, **labs, **data, **programs}

needles = {
    1: ['18/139', '0.129496', '162/283', '0.572438', '54/121', 'slow refund', 'outage', 'refund login', '[5,3,2,1]/11', '[1,1,2,2]/6'],
    2: ['printer', 'slow refund', 'θ(refund', 'θ(slow'],
    7: ['[5,1,0]', '[2,6,2]', '[1,1,4]', '(1, 0, 2)', '3.555202', '2.959365', '4.556651', '[3,7,6]', '[6,2,4]', '[7,7,2]'],
    9: ['quarantine', '.58', '.41', '10(1−p)', 'p>.9'],
    10: ['(3, 2)', '54/125', '12/35', '0.342857', '0.432', '5×6×7'],
    11: ['card-fraud', '72%', '4/37', '0.108108', '12/13', '0.923077', '1/51', '0.019608', '12/99'],
    14: ['[[1,2,0],[0,1,1],[3,0,0],[0,0,2],[2,1,0]]', '[0,1,0,1,0]', '[0,1,1]', '49/241', '192/241', '.203320', '4/13', '169/457', '[7,4,1]/12', '[1,2,4]/7', '16/245'],
}
failures = []
for task, words in needles.items():
    for word in words:
        pattern = re.compile(r'(?<![\d.])' + re.escape(word) + r'(?!\d)')
        for name, text in sources.items():
            if pattern.search(text):
                failures.append(f'practice {task}: "{word}" appears in {name}')

# Lab reach: controls that could otherwise reproduce a rewritten task.
reach = [
    ('Probabilities', "finite(num(d.fp), 1, 20, 'False-positive cost')", 'cost lab FP range 1–20 (task 11 needs 1:50)'),
    ('Probabilities', "finite(num(d.fn), 1, 20, 'False-negative cost')", 'cost lab FN range 1–20 (task 11 needs 1:50)'),
    ('Probabilities', "if (sum(counts) > 2) throw", 'integration lab traces at most two future tokens (task 10 needs three)'),
    ('Workflow', "finite(num(d.cost), 1, 20, 'Missed-fault cost')", 'rare-class cost range 1–20 (task 11 needs 50)'),
    ('Workflow', "odds = prior / (1 - prior) * 9", 'rare-class prior view holds LR fixed at 9 (task 11 needs 12)'),
    ('Workflow', "finite(num(d.lr), .1, 10, 'Likelihood ratio')", 'rare-class likelihood view LR range .1–10 (task 11 needs 12)'),
    ('Workflow', "complement(1, d.norm === 'true'", 'complement lab uses the fixed three-class table (task 7 uses another table)'),
]
for module, snippet, why in reach:
    if snippet not in labs[f'NaiveBayesReadingFlow{module}.jsx']:
        failures.append(f'lab reach guard missing: {why}')
if '[[8, 2, 0], [1, 7, 2], [0, 2, 8]]' not in data['naive-bayes-reading-flow-models.js']:
    failures.append('complement lab table changed; recheck task 7')

# Internal figure IDs and process narration must not reach learners.
for pattern in [r'\bD\d\d\b(?!")', r'retained, not rerun', r'new-program', r'arithmetic (repair|correction)', r'state-only continuation', r'original failed invocation']:
    for name, text in {'topic': topic, **labs}.items():
        visible = re.sub(r'job="D\d\d"|D\d\d: ', '', text)
        if re.search(pattern, visible):
            failures.append(f'process language /{pattern}/ in {name}')

print('\n'.join(failures) if failures else 'leak check: no practice answer, setup phrase, figure ID or process narration found; lab reach guards present')
sys.exit(1 if failures else 0)
