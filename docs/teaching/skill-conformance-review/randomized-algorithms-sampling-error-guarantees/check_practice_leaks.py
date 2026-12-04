"""Practice-leak check for Randomized Algorithms, Sampling & Error Guarantees (section 9 exercises).

Usage: python -B -X utf8 check_practice_leaks.py <rendered-text.txt> <lab-states.txt>

The rendered text is the page's main innerText with every disclosure open; the lab-state file holds the
innerText of every lab state reached by the browser sweep. For each exercise, its answers and distinctive
setup phrases must not appear in the body (everything outside section 9, including captions, figure labels
and programme output) or in any recorded lab state. The lab control ranges are also enumerated directly:
the budget lab's (epsilon, delta) pairs and the reservoir lab's (stream length, k) prefixes.
"""
import math
import sys
from fractions import Fraction
from math import comb

text = open(sys.argv[1], encoding='utf8').read()
labs = open(sys.argv[2], encoding='utf8').read()
start = text.index('9. Reconstruct the guarantee yourself')
end = text.index('The next topic in this module is')
body = text[:start] + text[end:]
exercises = text[start:end]

tokens = {
    'A': ['1/4096', '16/15', '15/16', '0…31', '0…29', 'five independent fair bits', '(1/16)'],
    'B': ['ACB, BAC', 'BCA or CAB', 'all rotations'],
    'C': ['1/21', '6/21', '1/2520', 'C(7,2)', 'seven distinct records', 'sensor log', 'device IDs', '4.76%'],
    'D': ['40n', '160n', '10⁻⁴', 'P(T≥40n)'],
    'E': ['[[2,1],[1,1]]', '[[1,1],[0,2]]', '[[2,4],[1,3]]', '[[2,4],[−1,5]]', '[[0,0],[2,−2]]', 'only errors are in the second row', 'seven independent tests', '1/128'],
    'F': ['2559', 'ln 100', '0.0018', 'within 0.03', 'three percentage points'],
    'G': ['7/27', '32768', '0.006104', '0.012207', '200 claims', '200/2'],
}
failures = []
for exercise, needles in tokens.items():
    for needle in needles:
        assert needle in exercises or needle == '4.76%', (exercise, needle, 'not in the exercise text: update this check')
        for where, haystack in (('body', body), ('lab states', labs)):
            if needle in haystack:
                failures.append(f'{exercise}: "{needle}" appears in the {where}')

# Budget lab: every reachable (epsilon, delta) and its halved tolerance.
budget = lambda e, d: math.ceil(math.log(2 / d) / (2 * e * e))
reachable = {budget(e, d) for e in (0.2, 0.1, 0.05, 0.02) for d in (0.1, 0.05, 0.01, 0.001)}
reachable |= {budget(e / 2, d) for e in (0.2, 0.1, 0.05, 0.02) for d in (0.1, 0.05, 0.01, 0.001)}
if budget(0.03, 0.02) in reachable:
    failures.append('F: the budget lab reaches the exercise count')
assert budget(0.03, 0.02) == 2559

# Reservoir lab: prefixes t = k..6 with k = 1..3; exercise C needs k = 2 at t = 7.
reservoir = {(t, k, Fraction(1, comb(t, k))) for k in (1, 2, 3) for t in range(k, 7)}
if any(t == 7 for t, _, _ in reservoir) or Fraction(1, 21) in {p for _, _, p in reservoir}:
    failures.append('C: the reservoir lab reaches the exercise subset probability')

# Verification lab fixtures: all errors are in the first row, so exercise E's second-row claim is unreachable.
fixtures = {'correct': [[4, 6], [1, 3]], 'cancellation': [[5, 5], [1, 3]], 'even': [[6, 6], [1, 3]]}
truth = [[4, 6], [1, 3]]
if any(claim[1] != truth[1] for claim in fixtures.values()):
    failures.append('E: a verification-lab fixture has a second-row error')

# Recompute the exercise answers.
assert Fraction(2, 32) ** 3 == Fraction(1, 4096) and Fraction(32, 30) == Fraction(16, 15)
assert [sum(1 for raw in range(32) if raw % 6 == out) for out in range(6)] == [6, 6, 5, 5, 5, 5]
assert Fraction(1, comb(7, 2)) == Fraction(1, 21) and Fraction(comb(6, 1), comb(7, 2)) == Fraction(2, 7) and 3 * 4 * 5 * 6 * 7 == 2520
A, B = [[2, 1], [1, 1]], [[1, 1], [0, 2]]
AB = [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
C = [[2, 4], [-1, 5]]
D = [[AB[i][j] - C[i][j] for j in range(2)] for i in range(2)]
assert AB == [[2, 4], [1, 3]] and D == [[0, 0], [2, -2]]
misses = [r for r in ((0, 0), (0, 1), (1, 0), (1, 1)) if all(sum(D[i][j] * r[j] for j in range(2)) == 0 for i in range(2))]
assert misses == [(0, 0), (1, 1)] and Fraction(len(misses), 4) ** 7 == Fraction(1, 128)
assert all(value % 2 == 0 for row in D for value in row)
assert 3 * Fraction(1, 3) ** 2 * Fraction(2, 3) + Fraction(1, 3) ** 3 == Fraction(7, 27)
assert 200 / 2 ** 15 <= 0.01 < 200 / 2 ** 14

print('\n'.join(failures) if failures else 'no practice answer or setup phrase found in the body or lab states; answers recompute')
sys.exit(1 if failures else 0)
