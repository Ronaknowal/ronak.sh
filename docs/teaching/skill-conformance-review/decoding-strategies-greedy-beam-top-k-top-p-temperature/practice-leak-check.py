"""Recompute the changed practice answers and check that no lab state or body text reaches them.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/decoding-strategies-greedy-beam-top-k-top-p-temperature/practice-leak-check.py
"""
import math
import re
from fractions import Fraction as F
from pathlib import Path

ok = True


def check(condition, message):
    global ok
    print(('PASS ' if condition else 'FAIL ') + message)
    ok = ok and condition


def softmax_t(p, t):
    w = [x ** (1 / t) for x in p]
    s = sum(w)
    return [x / s for x in w]


def entropy(q):
    return -sum(x * math.log(x) for x in q if x > 0)


# ---- answers ---------------------------------------------------------------
p2 = [F(9, 14), F(2, 7), F(1, 14)]
check([F(x, 14) for x in (9, 4, 1)] == p2 and F(9, 4) == F(9, 14) / F(2, 7), 'P2 q = (9/14, 2/7, 1/14), odds 9/4')
z = [3, 3, 3, 1]
e = [math.exp(v) for v in z]
q3 = [x / sum(e) for x in e]
check(round(q3[0], 6) == 0.318945 and round(q3[3], 6) == 0.043165, 'P3 q at T = 1')
check(round(math.log(3), 6) == 1.098612 and round(math.log(4), 6) == 1.386294, 'P3 limits log 3, log 4')
bound = -2.7 / 9 ** 0.5
check(abs(bound + 0.9) < 1e-12 and -0.95 < bound < -0.85, 'P14 bound −0.9 separates −0.95 and −0.85')
history = ['red', 'blue', 'green', 'red', 'blue']
table = {}
for i in range(len(history) - 2):
    table.setdefault(tuple(history[i:i + 2]), set()).add(history[i + 2])
check(table.get(('red', 'blue')) == {'green'} and len(table) == 3, 'P10 trigram map and ban')
rows = [6, 4, 3, 3]
check([r * 2500 for r in rows] == [15000, 10000, 7500, 7500] and sum(rows) * 2500 == 40000, 'P18 counts')

# P9: signed repetition and additive bias on logits off D14's half-step grid
z9 = [-1.2, 2.4]
signed = [x * 1.5 if x < 0 else x / 1.5 for x in z9]
check([round(x, 9) for x in signed] == [-1.8, 1.6] and [round(x - 0.5, 9) for x in z9] == [-1.7, 1.9], 'P9 answers')
raw, rule15, biased = set(), set(), set()
for k in range(-6, 7):
    z = [2 + k / 2, 1 + k / 2, -1 + k / 2]
    raw.update(round(x, 6) for x in z)
    rule15.update(round(x * 1.5 if x < 0 else x / 1.5, 6) for x in z)
    biased.update(round(z[0] + b / 2, 6) for b in range(-6, 7))
check(not ({-1.2, 2.4} & raw), 'D14 never shows the P9 logits (its scores sit on a half-step grid)')
check(not ({-1.8, 1.6} & rule15) and not ({-1.7, 1.9} & biased), 'D14 at r = 1.5 and its bias path never print the P9 answers')

# ---- lab reachability -------------------------------------------------------
base = [0.5, 0.25, 0.125, 0.0625, 0.0625]
tied = [0.4, 0.4, 0.1, 0.05, 0.05]
temps = [round(0.1 * k, 1) for k in range(1, 31)] + [0.5, 1, 2]
reach = set()
for p in (base, tied):
    for t in temps:
        q = softmax_t(p, t)
        reach.add(round(q[0] / q[1], 5))
        reach.add(round(entropy(q), 5))
        reach.update(round(x, 5) for x in q)
for value, name in [(2.25, 'P2 odds'), (round(9 / 14, 5), 'P2 q1'), (round(2 / 7, 5), 'P2 q2'),
                    (round(math.log(3), 5), 'P3 log 3'), (round(math.log(4), 5), 'P3 log 4'),
                    (0.31895, 'P3 q')]:
    check(value not in reach, f'D06/D07 never print {name} = {value}')
bounds = {round(s / L ** a, 6) for s in (-1.2, -1.6) for L in range(2, 13) for a in (0, 0.5, 1, 1.5, 2)}
check(-0.9 not in bounds, 'D20 never prints bound −0.9')
states = set()
for v in range(100, 2001, 100):
    for b in range(1, 6):
        for steps in range(1, 7):
            for f in range(0, b + 1):
                for replenish in (False, True):
                    r = [b if (s == 0 or replenish) else b - f for s in range(steps)]
                    states.add(tuple(x * v for x in r))
check((15000, 10000, 7500, 7500) not in states, 'D30 never reaches the P18 frontier')
check(not any(s[:2] == (15000, 10000) for s in states), 'D30 never shows a 15,000 then 10,000 frontier (single products like 7,500 = 1,500 x 5 are unrelated)')

# ---- body and drawing text --------------------------------------------------
topic = Path('src/learn/data/topics/decoding-strategies.jsx').read_text(encoding='utf-8')
body = topic.split("'18. Practice'")[0]
labs = ''.join(Path('src/learn/components/lesson-labs', n).read_text(encoding='utf-8') for n in
               ['DecodingFoundations.jsx', 'DecodingFilters.jsx', 'DecodingSearch.jsx', 'DecodingEvidence.jsx'])
for needle in ['9/14', '2.25', '1.098612', '1.386294', '0.318945', '.318945', '40,000', '15,000', '7,500',
               'red blue green', 'ha ha ha', '−2.7', '−.9']:
    check(needle not in body and needle not in labs, f'body and labs do not contain {needle!r}')
check('practice_answers' not in topic, 'answer programme is not shown or linked')
check(not Path('public/learn-code/decoding-strategies/practice_answers.py').exists(), 'answer programme is not served')
print('ALL PASS' if ok else 'SOME CHECKS FAILED')
