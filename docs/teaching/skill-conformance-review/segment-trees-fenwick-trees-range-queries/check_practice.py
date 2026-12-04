"""Practice-leak and arithmetic check for the range-query lesson's revised exercises.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/segment-trees-fenwick-trees-range-queries/check_practice.py
1. Recomputes every number in the "break an algebraic shortcut" and deque exercises.
2. Confirms that no answer or setup phrase of those exercises appears outside the practice section:
   lesson body, figure and lab source, programme source/output, and the practice guide data.
3. Confirms that the labs cannot reach the exercises' states (their operations and fixed values).
"""
import re
from functools import reduce
from math import gcd
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/segment-trees-fenwick-trees-range-queries.jsx'
OTHERS = [ROOT / p for p in (
    'src/learn/components/lesson-labs/RangeQueryLabs.jsx', 'src/learn/components/lesson-labs/RangeDequeLabs.jsx',
    'src/learn/components/lesson-labs/RangeQueryDrawings.jsx', 'src/learn/components/lesson-labs/RangeQueryLibraryBridge.jsx',
    'src/learn/data/range-query-examples.js', 'src/learn/data/range-query-models.js', 'src/learn/data/range-deque-models.js',
    'src/learn/data/range-query-library-output.json', 'src/learn/data/practice/segment-trees-fenwick-trees-range-queries.js',
    'public/learn-assets/segment-trees-fenwick-trees-range-queries/range_query_mechanisms.py',
    'public/learn-assets/segment-trees-fenwick-trees-range-queries/range_library_reference.py',
    'public/learn-assets/segment-trees-fenwick-trees-range-queries/range_library.cpp')]

failures = []
def check(condition, message):
    if not condition:
        failures.append(message)

# 1. arithmetic
check(reduce(gcd, [6, 9, 12]) == 3 and reduce(gcd, [6, 9, 12, 1]) == 1 and reduce(gcd, [6, 9, 12, 0]) == 3, 'gcd padding')
check(gcd(0, 7) == 7 and gcd(0, -7) == 7, 'gcd identity 0')
check(len({1, 2}) + len({2, 3}) == 4 and len({1, 2, 2, 3}) == 3, 'distinct counts')
check((5 ^ 3) == 6 and (3 ^ 6) == 5 and ((5 ^ 3) ^ (3 ^ 6)) == 3 and (5 ^ 3 ^ 6) == 0, 'overlapping xor')
check(((5 | 3) | (3 | 6)) == (5 | 3 | 6) and gcd(gcd(6, 9), gcd(9, 12)) == reduce(gcd, [6, 9, 12]), 'idempotent overlap')
mul_add = [3 * x + 2 for x in [2, 1]]
add_mul = [3 * (x + 2) for x in [2, 1]]
check(mul_add == [8, 5] and sum(mul_add) == 13 and add_mul == [12, 9] and sum(add_mul) == 21, 'tag order')
m, b = 1 * 3, 1 * 0 + 2  # old (3,0) then new (1,2)
check((m, b) == (3, 2) and m * 3 + b * 2 == 13, 'tag composition')

def window_min(values, width, keep_oldest):
    from collections import deque
    dq, out = deque(), []
    for i, x in enumerate(values):
        while dq and dq[0] <= i - width:
            dq.popleft()
        while dq and (values[dq[-1]] > x if keep_oldest else values[dq[-1]] >= x):
            dq.pop()
        dq.append(i)
        if i + 1 >= width:
            out.append((values[dq[0]], dq[0]))
    return out
check(window_min([3, 1, 1, 2], 3, True) == [(1, 1), (1, 1)], 'oldest tied minimum')
check(window_min([3, 1, 1, 2], 3, False) == [(1, 2), (1, 2)], 'newest tied minimum')
ranges = [(l, r) for l in range(3) for r in range(l + 1, 3) if sum([1, 1][l:r]) >= 1]
check(ranges == [(0, 1), (0, 2), (1, 2)], 'count counterexample')

# 2. phrases outside the practice section
topic = TOPIC.read_text(encoding='utf-8')
start = topic.index('9. Design and test a new summary')
body = topic[:start]
practice = topic[start:]
outside = body + ''.join(p.read_text(encoding='utf-8') for p in OTHERS)
phrases = ['[6,9,12]', '6, 9, 12', 'gcd', 'XOR', 'xor', '[5,3,6]', '5, 3, 6', 'distinct value', '[1,2,2,3]', 'multiply by 3',
           '[3,1,1,2]', '3, 1, 1, 2', 'oldest tied', 'strictly greater']
for phrase in phrases:
    check(phrase in practice or phrase in ('strictly greater', 'xor', '[1,2,2,3]', '6, 9, 12', '5, 3, 6', '3, 1, 1, 2'), f'phrase not in practice (stale list?): {phrase}')
    if phrase in outside:
        where = 'body' if phrase in body else 'another lesson file'
        check(False, f'leak: "{phrase}" appears in the {where}')
# The old leaked tasks must be gone from the practice section too. ([2,2,2] remains only as the
# moving-maximum programme's newest-tie demonstration; no exercise asks about it now.)
for old in ['average two averages', 'set-then-add', 'two overlapping four-element blocks', 'For [2,2,2] and width 2']:
    check(old not in practice, f'old exercise text remains: {old}')

# 3. lab reach: the labs offer only sum/min/max folds, set/add lazy maps and a maximum deque.
labs = (ROOT / 'src/learn/components/lesson-labs/RangeQueryLabs.jsx').read_text(encoding='utf-8')
deque_labs = (ROOT / 'src/learn/components/lesson-labs/RangeDequeLabs.jsx').read_text(encoding='utf-8')
check(re.search(r'<option value="(gcd|xor|distinct)"', labs) is None, 'a lab offers a gcd/xor/distinct combine')
check('value="multiply"' not in labs, 'the lazy lab offers multiplication')
check('min' not in re.findall(r'movingMaximumTrace\(([^)]*)\)', deque_labs).__str__(), 'the deque lab computes minima')

print('PASS' if not failures else 'FAIL')
for failure in failures:
    print(' -', failure)
raise SystemExit(1 if failures else 0)
