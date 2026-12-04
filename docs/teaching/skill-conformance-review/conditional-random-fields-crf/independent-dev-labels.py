"""Write src/learn/data/crf-independent-dev.json from the lesson's own program.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/conditional-random-fields-crf/independent-dev-labels.py

It copies public/learn-assets/crf/crf_example.py and ewt-sequences.json into a
temporary folder, runs the program unchanged, checks that its printed output is
the one shown in the lesson and that the chain model reproduces every stored
development prediction and marginal in src/learn/data/crf-data.json, then
writes the independent model's Viterbi labels for the same 40 sentences.
"""
import contextlib
import io
import json
import os
import runpy
import shutil
import tempfile
from pathlib import Path

import numpy as np

ROOT = Path.cwd()
ASSETS = ROOT / 'public/learn-assets/crf'
DATA = ROOT / 'src/learn/data/crf-data.json'
OUT = ROOT / 'src/learn/data/crf-independent-dev.json'

stored = json.loads(DATA.read_text(encoding='utf-8'))
with tempfile.TemporaryDirectory() as folder:
    for name in ('crf_example.py', 'ewt-sequences.json'):
        shutil.copy(ASSETS / name, folder)
    here = os.getcwd()
    buffer = io.StringIO()
    try:
        os.chdir(folder)
        with contextlib.redirect_stdout(buffer):
            program = runpy.run_path('crf_example.py')
    finally:
        os.chdir(here)
assert buffer.getvalue() == stored['stdout'], buffer.getvalue()

infer, vectorizer, features = program['infer'], program['vectorizer'], program['features']
independent_weights, independent_transitions, _ = program['models']['independent']
chain_weights, chain_transitions, _ = program['models']['chain']
rows = [row for row in program['rows'] if row['split'] == 'dev']
out, correct, changed = [], 0, 0
for row, record in zip(rows, stored['development'], strict=True):
    assert row['id'] == record['id']
    x = vectorizer.transform(features(row['tokens']))
    _, _, _, independent = infer(x @ independent_weights, independent_transitions)
    _, nodes, _, chain = infer(x @ chain_weights, chain_transitions)
    assert chain == record['prediction']
    assert np.allclose(nodes, record['marginals'], atol=1e-9)
    correct += sum(int(a == b) for a, b in zip(independent, record['gold']))
    changed += independent != chain
    out.append({'id': row['id'], 'independent': independent})
assert correct == 269, correct  # 269/341, the independent model's printed development accuracy
OUT.write_text(json.dumps({
    'source': 'Independent-model Viterbi labels for the 40 development sentences, printed by fitting crf_example.py '
              '(Python 3.12, NumPy, SciPy, scikit-learn); label indices 0 NOUN, 1 VERB, 2 OTHER.',
    'development': out}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
print(json.dumps({'sentences': len(out), 'independentCorrect': correct, 'sentencesWhereModelsDiffer': changed}))
