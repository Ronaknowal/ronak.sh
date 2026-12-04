"""Practice-leak and answer check for the closing exercises (run with: python -B practice_leak_check.py).

1. Recomputes every answer the revised exercises state, by brute force.
2. Searches the lesson body (everything before the closing practice section), every figure and lab source,
   and every programme's printed output for the exercises' distinctive answers and setup phrases.
3. Recomputes what the reward lab would display if a learner typed the rota bonuses, and checks that the
   exactly-two answer is not among its values.
"""
import bisect
import json
import re
import sys
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/dynamic-programming-states-transitions-optimization.jsx'
SOURCES = [
    ROOT / 'src/learn/components/lesson-labs/DynamicProgrammingLabs.jsx',
    ROOT / 'src/learn/components/lesson-labs/DynamicProgrammingDrawings.jsx',
    ROOT / 'src/learn/components/lesson-labs/DpStateFamiliesLabs.jsx',
    ROOT / 'src/learn/data/dynamic-programming-models.js',
    ROOT / 'src/learn/data/dp-state-families-models.js',
]
EXAMPLES = [ROOT / 'src/learn/data/dynamic-programming-examples.js', ROOT / 'src/learn/data/dp-state-families-examples.js']
failures = []


def check(condition, message):
    if not condition:
        failures.append(message)


# 1. Answers.
def exactly(rewards, k):
    best = None
    for chosen in combinations(range(len(rewards)), k):
        if any(b - a == 1 for a, b in zip(chosen, chosen[1:])):
            continue
        total = sum(rewards[i] for i in chosen)
        if best is None or total > best[0]:
            best = (total, list(chosen))
    return best


def free(rewards):
    options = [exactly(rewards, k) for k in range(len(rewards) + 1)]
    return max((o for o in options if o), key=lambda o: o[0])


check(exactly([6, 2, 8, 1, 5], 2) == (14, [0, 2]), 'rota exactly-two')
check(free([6, 2, 8, 1, 5]) == (19, [0, 2, 4]), 'rota free optimum')
check(exactly([4], 2) is None, 'one-shift rota impossible')
check(exactly([-4, -1, -6, -2], 2) == (-3, [1, 3]), 'negative rota')


def unbounded(items, capacity, ascending):
    best = [0] * (capacity + 1)
    for weight, value in items:
        order = range(weight, capacity + 1) if ascending else range(capacity, weight - 1, -1)
        for c in order:
            best[c] = max(best[c], value + best[c - weight])
    return best[capacity]


check(unbounded([(4, 7)], 8, True) == 14 and unbounded([(4, 7)], 8, False) == 7, 'unbounded descending counterexample')


def lcs_true(a, b):
    table = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            table[i][j] = table[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(table[i - 1][j], table[i][j - 1])
    return table[-1][-1]


def lcs_cached_by_i(a, b):
    memo, calls = {}, []

    def solve(i, j):
        calls.append((i, j))
        if i == 0 or j == 0:
            return 0
        if i in memo:
            return memo[i]
        result = 1 + solve(i - 1, j - 1) if a[i - 1] == b[j - 1] else max(solve(i - 1, j), solve(i, j - 1))
        memo[i] = result
        return result
    return solve(len(a), len(b)), calls


wrong, calls = lcs_cached_by_i('AA', 'BAB')
check(lcs_true('AA', 'BAB') == 1 and wrong == 2, 'LCS i-only counterexample')
check(calls.index((1, 2)) < calls.index((2, 2)) < calls.index((1, 1)), 'LCS trace order lcs(1,2) then lcs(2,2) then lcs(1,1)')


def tails_nondecreasing(values):
    tails = []
    for value in values:
        position = bisect.bisect_right(tails, value)
        if position == len(tails):
            tails.append(value)
        else:
            tails[position] = value
    return tails


check(tails_nondecreasing([2, 6, 6, 1]) == [1, 6, 6], 'nondecreasing tails')

# 2. Phrase search outside the closing practice.
topic = TOPIC.read_text(encoding='utf-8')
body = topic[:topic.index('lesson-ending--practice')]
haystacks = {'lesson body': body}
for path in SOURCES:
    haystacks[path.name] = path.read_text(encoding='utf-8')
for path in EXAMPLES:
    text = path.read_text(encoding='utf-8')
    haystacks[path.name + ' expected output'] = ' '.join(re.findall(r"expected['\"]?\s*:\s*(['\"])(.*?)\1", text, re.S) and [m[1] for m in re.findall(r"expected['\"]?\s*:\s*(['\"])(.*?)\1", text, re.S)])

PHRASES = ['6, 2, 8, 1, 5', '6,2,8,1,5', 'exactly two shifts', 'rota', '−4, −1, −6, −2', '-4, -1, -6, -2', '−3 at [1, 3]', 'at shifts', '(4, 7)', 'weight 4 and value 7',
           'BAB', 'lcs(1, 1)', 'key i alone', '2, 6, 6, 1', '[1, 6, 6]', '1, 6, 6', 'exactly-two', 'F(i, k)', 'F(i,k)',
           # earlier leaked setups that must stay out of the closing practice answers
           '5,−1,4,8', '5, −1, 4, 8']
hits = []
for name, text in haystacks.items():
    for phrase in PHRASES:
        if phrase in text:
            hits.append((name, phrase))
# The exercise name is allowed once in the body: it names the closing exercise as a forward pointer.
allowed = {('lesson body', 'exactly two shifts')}
for name, phrase in hits:
    if (name, phrase) not in allowed:
        failures.append(f'leak: {phrase!r} in {name}')
check(body.count('exactly two shifts') == 1 and '“exactly two shifts”' in body, 'body mentions the exercise only by name')

practice = topic[topic.index('lesson-ending--practice'):topic.index('<DsaPractice')]
for old in ['[3,5,6,2]', '[3, 5, 6, 2]', '{A,C}', "{'{'}A,C{'}'}", 'target 6', '[5,−1,4,8]']:
    check(old not in practice, f'old body-answered setup still in practice: {old}')

# 3. Reward lab with the rota typed in: it shows the free recurrence only.
rewards = [6, 2, 8, 1, 5]
values = [0] * (len(rewards) + 2)
for i in range(len(rewards) - 1, -1, -1):
    values[i] = max(values[i + 1], rewards[i] + values[i + 2])
check(14 not in values, f'reward lab would display 14: {values}')

print(json.dumps({'failures': failures, 'lab_values_for_rota': values}, ensure_ascii=False, indent=1))
sys.exit(1 if failures else 0)
