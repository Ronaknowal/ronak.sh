"""Recompute the changed practices and check that no figure state or body text gives them away.

Run from the repository root: python -B docs/teaching/skill-conformance-review/<topic>/practice-check.py
"""
from fractions import Fraction as Fr
from itertools import product
from math import sqrt
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
topic = (ROOT / 'src/learn/data/topics/data-curation-pipelines.jsx').read_text(encoding='utf-8')
labs = (ROOT / 'src/learn/components/lesson-labs/CurationPipelineFlow.jsx').read_text(encoding='utf-8')
body, practice = topic.split("data-lesson-ending=\"practice\"")[0], topic.split("data-lesson-ending=\"practice\"")[1].split('further-learning')[0]
out = {}


def confusion(rows, kept):
    tp = sum(1 for i, (s, y) in enumerate(rows) if i in kept and y)
    fp = sum(1 for i, (s, y) in enumerate(rows) if i in kept and not y)
    fn = sum(1 for i, (s, y) in enumerate(rows) if i not in kept and y)
    p = Fr(tp, tp + fp) if tp + fp else None
    r = Fr(tp, tp + fn) if tp + fn else None
    return tp, fp, fn, p, r


# P1: two copies of L (a characters), two other 3-character lines.
share = lambda a: Fr(a, 2 * a + 6)
assert share(3) == Fr(1, 4) and abs(float(share(10)) - .385) < 5e-4
assert all(share(a) < Fr(1, 2) for a in range(1, 10000))
assert all((Fr(2 * a, 3 * a + 6) > Fr(1, 2)) == (a > 6) for a in range(1, 200))
out['P1'] = {'incidence': '1/4', 'share': 'a/(2a+6) < 1/2', 'third copy exceeds 1/2 when a > 6': True}

# P4: three-way tie and k = 2.
p4 = {'R': .7, 'K': .7, 'F': .7, 'T': .9}
ranked = sorted(p4, key=lambda k: (-p4[k], k))
assert ranked[:2] == ['T', 'F'] and sorted(k for k in p4 if p4[k] >= .7) == ['F', 'K', 'R', 'T']
out['P4'] = {'exact k=2': ranked[:2], 'threshold .7': 'all four'}

# P5: five records.
p5 = list(zip([.93, .74, .68, .61, .52], [0, 1, 0, 1, 1]))
a = confusion(p5, {i for i, (s, _) in enumerate(p5) if s >= .55})
b = confusion(p5, {i for i, (s, _) in enumerate(p5) if s >= .65})
assert a == (2, 2, 1, Fr(1, 2), Fr(2, 3)) and b == (1, 2, 2, Fr(1, 3), Fr(1, 3))
out['P5'] = {'.55': [str(a[3]), str(a[4])], '.65': [str(b[3]), str(b[4])]}

# P7: square-root transform of three probabilities.
p7, y7 = [.64, .25, .04], [1, 0, 1]
before = sum((p - y) ** 2 for p, y in zip(p7, y7)) / 3
after = sum((sqrt(p) - y) ** 2 for p, y in zip(p7, y7)) / 3
assert abs(before - 1.1137 / 3) < 1e-12 and abs(after - .31) < 1e-12
out['P7'] = {'before': round(before, 6), 'after': round(after, 6)}

# P8: crossover.
first = next(N for N in range(1, 10000) if 600 + 80 * 15 + 3 * N < 15 * N)
assert first == 151 and 600 + 80 * 15 + 3 * 150 == 15 * 150
# Section 11 worked example (different numbers).
assert next(N for N in range(1, 10000) if 200 + 50 * 20 + 2 * N < 20 * N) == 67
out['P8'] = {'first cheaper N': first}

# Figure C10: every reachable state (rule x threshold step x k x tie).
c10 = {'A': (.9, 1), 'B': (.8, 0), 'C': (.7, 1), 'D': (.35, 0)}
states = set()
for tie, mode in product([False, True], ['threshold', 'count']):
    rows = [((.8 if tie and k in 'AB' else s), y, k) for k, (s, y) in c10.items()]
    rows.sort(key=lambda r: (-r[0], r[2]))
    values = [i / 20 for i in range(21)] if mode == 'threshold' else range(5)
    for v in values:
        kept = {i for i, r in enumerate(rows) if r[0] >= v - 1e-12} if mode == 'threshold' else set(range(v))
        tp, fp, fn, p, r = confusion([(s, y) for s, y, _ in rows], kept)
        states.add((p, r))
assert all(r not in (Fr(2, 3), Fr(1, 3)) for _, r in states), states
assert (Fr(1, 2), Fr(2, 3)) not in states and (Fr(1, 3), Fr(1, 3)) not in states
out['C10 reachable (precision, recall)'] = sorted({(str(p), str(r)) for p, r in states})

# Figure C11: four transform states never print a P7 Brier value.
c11 = [(.6, 1), (.8, 0)]
briers = {round(sum(((s * s if sq else s) - y) ** 2 for s, y in c11) / 2, 6) for sq in (False, True)}
assert not briers & {round(before, 6), round(after, 6)}
out['C11 Brier values'] = sorted(briers)

# Text: practice setups and answers do not appear in the body or the figures.
needles = ['.93', '.74,', '.61,', '.52', 'R:.7', '.64,.25,.04', '.371233', '= .31', '151', 'N > 150', '1,800',
           '2a + 6', 'a/(2a', 'k=2', '1/3, 1/3']
has = lambda nd, text: re.search(r'(?<![0-9])' + re.escape(nd), text) is not None
hits = {nd: (has(nd, body), has(nd, labs)) for nd in needles if has(nd, body) or has(nd, labs)}
assert not hits, hits
# Retired setups are gone everywhere.
for old in ['.95', '[.8,.4]', '1200/18≈66.667', 'Z:.6']:
    assert old not in topic and old not in labs, old
out['text leaks'] = 'none'
print(json.dumps(out, indent=1, default=str))
