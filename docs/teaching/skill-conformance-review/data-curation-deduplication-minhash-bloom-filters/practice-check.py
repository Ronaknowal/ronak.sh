"""Recompute practices 2, 5 and 6 and confirm their setups and answers are absent from lesson text and lab states.

Run from the repository root: python -B docs/teaching/skill-conformance-review/data-curation-deduplication-minhash-bloom-filters/practice-check.py
"""
import json
import math
import re
from pathlib import Path

root = Path(__file__).resolve().parents[4]
topic = (root / 'src/learn/data/topics/data-curation-deduplication.jsx').read_text(encoding='utf-8')
labs = (root / 'src/learn/components/lesson-labs/DataCurationFlow.jsx').read_text(encoding='utf-8')
models = (root / 'src/learn/data/data-curation-models.js').read_text(encoding='utf-8')
body = topic[:topic.index('lesson-ending--practice')]
out = {}

# Practice 2: 5-shingle answer, 12-shingle post, 4 shared.
a, b, i = 5, 12, 4
u = a + b - i
out['p2'] = {'union': u, 'jaccard': i / u, 'answer_in_post': i / a, 'post_in_answer': i / b}
assert abs(i / u - .307692) < 5e-7 and i / a == .8 and abs(i / b - .333333) < 5e-7
# Unreachable: ShingleLab document A ('the cat sat down') has at most 4 shingles; ContainmentFigure excerpt has 2.
inspector = json.loads((root / 'public/learn-code/data-curation-deduplication/audit-inspector.json').read_text(encoding='utf-8'))
assert not [p for p in inspector['pairs'] if sorted((p['shingles_a'], p['shingles_b'])) == [5, 12] and p['intersection'] == 4]

# Practice 5: addresses and budget.
keys = {'fir': [2, 7, 11], 'yew': [3, 7, 14], 'pine': [0, 6, 11], 'larch': [3, 9, 14]}
bits = sorted({x for v in keys.values() for x in v})
birch, cedar = [2, 6, 9], [0, 8, 14]
assert bits == [0, 2, 3, 6, 7, 9, 11, 14]
assert all(x in bits for x in birch) and 8 not in bits
cleared = set(bits) - set(keys['yew'])
assert [k for k, v in keys.items() if k != 'yew' and not set(v) <= cleared] == ['fir', 'larch']
n, p = 4000, .005
m = math.ceil(-n * math.log(p) / math.log(2) ** 2)
rate = lambda k: (-math.expm1(-k * n / m)) ** k
assert m == 44112 and rate(8) < rate(7) and math.ceil(m / 8) == 5514
out['p5'] = {'bits_set': bits, 'm': m, 'ideal_k': m / n * math.log(2), 'rate7': rate(7), 'rate8': rate(8), 'bytes': math.ceil(m / 8)}
# Lab capacity is fixed at 1,000 with targets .1/.01/.001; lab keys are oak/elm/ash and query-49/query-0.
assert 'bloomBudget(1000,' in labs and '.005' not in re.findall(r"\[\.1,'10%'\].*?\]\]", labs)[0]

# Practice 6: four-set chain.
S = {'P': {1, 2, 3, 4}, 'Q': {2, 3, 4, 5}, 'R': {3, 4, 5, 6}, 'S': {4, 5, 6, 7}}
J = lambda x, y: len(S[x] & S[y]) / len(S[x] | S[y])
def direct(t):
    kept = []
    for k in 'PQRS':
        if not any(J(k, r) >= t for r in kept):
            kept.append(k)
    return kept
assert direct(.5) == ['P', 'R'] and direct(.3) == ['P', 'S']
out['p6'] = {f'{x}{y}': round(J(x, y), 6) for x in 'PQRS' for y in 'PQRS' if x < y} | {'direct_.5': direct(.5), 'direct_.3': direct(.3)}
assert 'new Set([1,2]), new Set([1,2,3]), new Set([2,3])' in models  # the lab draws three sets only

# Leak scan of body prose and lab source for answer and setup strings.
needles = ['4/13', '.307692', '44,112', '5,514', 'birch', 'cedar', 'larch', 'forum', '.142857', '1/7', 'P–R', 'Q–S', '{1,2,3,4}']
hits = {s: [name for name, text in [('body', body), ('labs', labs), ('models', models)] if s in text] for s in needles}
assert not any(hits.values()), hits
out['leak_scan'] = 'clean'
print(json.dumps(out, indent=1))
