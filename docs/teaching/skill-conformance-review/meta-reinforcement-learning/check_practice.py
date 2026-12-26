"""Checks the numbers of the practice solutions."""
from fractions import Fraction as F
import numpy as np


def turn(shares, visits):                       # visits on which the right place has been found, on average
    return sum(F(s, sum(shares)) * max(visits - i, 0) for i, s in enumerate(shares))


print('1  in turn, 2 and 3 visits:', *(float(turn((4, 2, 2, 1, 1), n)) for n in (2, 3)), ' with the plan: 1 2')
for base in (.5, -.5):
    p = np.array([.5, .25, .25])
    push = 2 * (0 - base) * (np.eye(3)[1] - p)
    q = p * np.exp(push)
    print(f'2  base {base}: pushes', push, 'new chances', (q / q.sum()).round(3))
done, own, later = np.array([0, 0, 1, 1]), np.array([1, 1, 0, 0]), np.array([0, 1, 3, 3])
print('3  push on look:', *(float(((g - g.mean()) * (done - .5)).mean()) for g in (own, later, own + later)))
total = lambda first, n: sum(first[min(i, 3)] for i in range(n))
print('4  all four:', total((2, 5, 9, 9), 4), total((6, 7, 7, 7), 4), ' five and six episodes:', *((total((2, 5, 9, 9), n), total((6, 7, 7, 7), n)) for n in (5, 6)))
for shares in ((2, 1, 1, 1, 1), (1,) * 6):
    print('6  shares', shares, 'in turn against a climb of two mornings, 1 to 8 mornings:', *(f'{float(2 * turn(shares, n)):.2f}/{2 * max(n - 2, 0)}' for n in range(1, 9)))
