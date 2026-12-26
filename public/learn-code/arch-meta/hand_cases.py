"""The sums the lesson does by hand, as a program.

Run:  python -I -B hand_cases.py
"""
import sys
from math import erf, sqrt

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")


def normal_below(z):
    return 0.5 * (1.0 + erf(z / sqrt(2.0)))


def kendall(a, b):
    same = other = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            sign = (a[i] - a[j]) * (b[i] - b[j])
            same += sign > 0
            other += sign < 0
    return same, other, (same - other) / (len(a) * (len(a) - 1) / 2)


print("The space")
print(f"  shapes 4 x 7 = {4 * 7}; dial settings 11 x 3 = {11 * 3}; settings {28 * 33}")
print(f"  settings fitted on all jobs {28 * 11}; on a shortened book {28 * 22} = {28 * 22 / 924:.3f} of all")
print(f"  smallest window: 30% of 10, 14, 20, 30 jobs, never under 6 -> {[max(6, round(0.3 * n)) for n in (10, 14, 20, 30)]} jobs for 5 weights")

print("Lost share: the plain average errs by 2.5 hours, the best of the 924 by 0.5, the kept setting by 0.8")
print(f"  ({0.8} - {0.5}) / ({2.5} - {0.5}) = {(0.8 - 0.5) / (2.5 - 0.5):.3f}")

print("Kendall's tau: four shapes ranked 1 2 3 4 on one kind of job and 2 1 3 4 on another")
same, other, tau = kendall([1, 2, 3, 4], [2, 1, 3, 4])
print(f"  pairs in the same order {same}, in the opposite order {other}, tau = ({same} - {other}) / 6 = {tau:.3f}")

print("Keeping the worse of two settings: true errors 0.1 hours apart")
for jobs, noise in ((20, 0.15), (6, 0.15 * sqrt(20 / 6))):
    z = -0.1 / (noise * sqrt(2.0))
    print(f"  check on {jobs} jobs, noise {noise:.3f} hours: z = {z:.3f}, chance {normal_below(z):.3f}")

print("Two dials, two kinds of job (errors in hours; columns a1b1, a1b2, a2b1, a2b2)")
tasks = np.array([[1.0, 2.0, 9.0, 10.0], [3.0, 1.0, 11.0, 9.0]])
plain = np.array([11.0, 12.0])
grid = tasks.reshape(2, 2, 2)                       # task, dial A, dial B
one = grid[0]
total = one.var()
share_a = one.mean(axis=1).var() / total
share_b = one.mean(axis=0).var() / total
print(f"  first kind: mean {one.mean():.2f}, variance {total:.2f}; share of the variance: A {share_a:.3f}, B {share_b:.3f}")
means = tasks.mean(axis=0)
favourite = int(np.argmin(means))
fa, fb = divmod(favourite, 2)
print(f"  mean over both kinds: {means.tolist()} -> the record's favourite is a{fa + 1}b{fb + 1}")
for name, axis, value in (("A", 1, fa), ("B", 2, fb)):
    prices = []
    for t in range(2):
        held = np.take(grid[t], value, axis=axis - 1).min()
        prices.append((held - grid[t].min()) / (plain[t] - grid[t].min()))
    print(f"  price of fixing {name} at its favourite value: {[round(float(p), 3) for p in prices]}, mean {np.mean(prices):.3f}")

print("The bill: a record of 28 shapes at default dials on 24 past kinds of job")
print(f"  24 x 28 = {24 * 28} trainings")
for saved in (12, 24):
    print(f"  saving {saved} trainings on every new kind of job: {24 * 28} / {saved} = {24 * 28 / saved:.0f} new kinds of job to break even")
