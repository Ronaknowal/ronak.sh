"""Checks the numbers of the practice solutions with their own small sums. python -B check_practice.py"""
import sys
from fractions import Fraction as F
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / 'public/learn-code/belief-rl'))
from plans import cross_out, week  # noqa: E402

show = lambda v: ' '.join(f'{float(x):.3f}' for x in v)
three = (F(5, 10), F(3, 10), F(2, 10))
print('1  belief', show(cross_out(three, 1)), ' one break held, likeliest, list:', show(week(r, 1, 8, three) for r in ('held', 'likeliest', 'list')))
two = (F(1, 2),) * 2
print('2  held, dropped, map:', show(week(r, 5, 8, two) for r in ('held', 'dropped', 'map')))
town = (F(7, 10), F(1, 10), F(1, 10), F(1, 10))
print('3  first break list', show([week('list', 1, 8, town)]), ' week, list against map with 1 and 2 minutes extra:', show(week(r, 5, 8, town, e) for e in (1, 2) for r in ('list', 'map', 'best')))
print('4  evenings with light, 1 to 6 evenings: in turn', show(sum(F(1, 3) * max(n - i, 0) for i in range(3)) for n in range(1, 7)), ' sheet', show(F(max(n - 1, 0)) for n in range(1, 7)))
half = (F(1, 2), F(1, 4), F(1, 4))
print('4c one evening: draw', show([sum(p * p for p in half)]), ' likeliest', show([half[0]]))
b = (F(4, 10), F(3, 10), F(2, 10), F(1, 10))
for n in (1, 2):
    b = tuple(p * (F(3, 4) if i == 2 else F(1, 12)) for i, p in enumerate(b))
    print(f'5  after caretaker {n}: products', show(b), 'sum', show([sum(b)]), end='  ')
    b = tuple(p / sum(b) for p in b)
    print('belief', show(b))
print('8  limit', F(3, 10) / F(13, 10), show([F(3, 13)]))
