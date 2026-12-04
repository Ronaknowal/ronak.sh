"""Recompute the numbers drawn in the PyTorch lesson's forward-pass figure and stated in its text.

Run from the repository root: python -B docs/teaching/skill-conformance-review/pytorch/forward-trace-check.py
Uses the lesson's own programme (stratified split, starting weights) and the Wine CSV; needs NumPy and torch
(the programme imports torch). Compares with the constants in pytorch-models.js and prints a summary.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
spec = importlib.util.spec_from_file_location('pytorch_workflow', ROOT / 'public/learn-code/pytorch/pytorch_workflow.py')
workflow = importlib.util.module_from_spec(spec)
sys.dont_write_bytecode = True
spec.loader.exec_module(workflow)

table = np.loadtxt(ROOT / 'public/learn-assets/neural-training-diagnostics-reproducible-experiments/wine.csv', delimiter=',', skiprows=1)
raw, labels = table[:, 2:], table[:, 1].astype(np.int64)
train, _, _ = workflow.stratified_split(labels)
center, scale = raw[train].mean(axis=0), raw[train].std(axis=0)
parameters = workflow.initialize(13, 12, 3)
by_class = [train[labels[train] == c] for c in range(3)]
rows = [int(by_class[0][0]), int(by_class[1][0]), int(by_class[2][0]), int(by_class[1][1])]
x = (raw[rows] - center) / scale
z = x @ parameters['w1'] + parameters['b1']
s = np.maximum(z, 0) @ parameters['w2'] + parameters['b2']
shifted = s - s.max(axis=1, keepdims=True)
log_p = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
y = labels[rows]
row_losses = -log_p[np.arange(4), y]

source = (ROOT / 'src/learn/components/lesson-labs/pytorch-models.js').read_text(encoding='utf-8')
block = source[source.index('export const forwardTrace'):]
block = block[:block.index('};') + 1]
def array(name):
    match = re.search(name + r':\s*(\[[\s\S]*?\]),\n\s*[a-zA-Z]', block + '\n x')
    return json.loads(re.sub(r',\s*\]', ']', match.group(1)))
checks = {
    'rowIds': array('rowIds') == [int(table[r, 0]) for r in rows],
    'labels': array('labels') == y.tolist(),
    'reluOn': array('reluOn') == (z > 0).astype(int).tolist(),
    'logits': np.allclose(array('logits'), np.round(s, 3), atol=0),
    'rowLosses': np.allclose(array('rowLosses'), np.round(row_losses, 3), atol=0),
    'loss 1.98': round(float(row_losses.mean()), 3) == 1.98,
    'traced row 114 lowest score is its label': int(np.argmin(s[1])) == int(y[1]) == 1,
    'row 114 loss is second largest': sorted(row_losses)[-2] == row_losses[1],
}
# Practice answers (computed, not stated from memory).
L = lambda w: 0.5 * np.mean(((w * np.array([1., 3.])) - np.array([3., 9.])) ** 2)
g = lambda w: np.mean(((w * np.array([1., 3.])) - np.array([3., 9.])) * np.array([1., 3.]))
checks['P2 L(0)=22.5, g(0)=-15'] = (L(0) == 22.5) and (g(0) == -15)
checks['P2 rate 0.1 -> 5.625'] = np.isclose(L(0 - 0.1 * g(0)), 5.625)
checks['P2 rate 0.5 -> 50.625'] = np.isclose(L(0 - 0.5 * g(0)), 50.625)
checks['P2 rate 0.4 -> same loss'] = np.isclose(L(0 - 0.4 * g(0)), 22.5)
checks['P7 56 batches = 14 steps'] = 56 // 4 == 14 and 58 % 4 == 2
print(json.dumps({k: bool(v) for k, v in checks.items()}, indent=1))
assert all(checks.values())
print('all forward-trace and practice numbers agree')
