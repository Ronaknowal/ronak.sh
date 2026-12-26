"""python -B check_practice.py : works out the answers and hints of the practice section."""
import os, sys
from fractions import Fraction as F
CODE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/mann"); sys.path.insert(0, CODE)
print("1", sum(F(1, k) for k in (1, 2, 3, 4)) / 4, float(sum(F(1, k) for k in (1, 2, 3, 4)) / 4))
print("2", round(float(sum(F(1, k) for k in (4, 5, 6, 7, 8)) / 5), 3), "blind", 1 / 8, "best chance", 1 / 4)
def trace(day, recent, lines=3):
    slate, used, written = [""] * lines, [-1] * lines, [-1] * lines
    for t, who in enumerate(day):
        there = who in slate
        if there: k = slate.index(who)
        else:
            by = used if recent else written
            k = by.index(min(by)); slate[k] = who; written[k] = t
        used[k] = t; yield who, there, "".join(s or "-" for s in slate)
for recent in (False, True): print("3", "least recent" if recent else "in order", list(trace("ABCADBA", recent)))
print("4 share of the way", round((.40 - .25) / (25 / 48 - .25), 2))
print("5 turn, on the table, call belongs to:", [(t, t, t - 2 if t > 2 else None) for t in range(1, 5)])
