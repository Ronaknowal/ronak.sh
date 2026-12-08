"""Recompute the changed practice answers and confirm no lab state prints them.

Run: python -B practice-leak-check.py
Lab ranges mirror ServingQueueFigures.jsx / ServingQueueWorkFigures.jsx.
"""
from fractions import Fraction as F
from itertools import product

failures = []


def r4(value):
    return round(float(value), 4)


# Practice 7: Kingman with mean .4, rho .75, Ca2 1.5, Cs2 .7
p7_wait = (1.5 + 0.7) / 2 * 0.75 / 0.25 * 0.4
p7 = {r4(p7_wait), r4(p7_wait + 0.4), r4((1.5 + 0.7) / 2)}
assert abs(p7_wait - 1.32) < 1e-12
d11 = set()
for ca, cs in product([k * 0.5 for k in range(11)], repeat=2):
    for rho in [k * 0.05 for k in range(20)]:
        for mean in [0.5, 1, 1.5, 2]:
            d11 |= {r4((ca + cs) / 2 * rho / (1 - rho) * mean), r4((ca + cs) / 2)}
if p7 & d11:
    failures.append(('P7 reachable in D11', p7 & d11))

# Practice 10: M/M/1/K, K = 9, lambda = mu = 8
K, lam = 9, F(8)
p10 = {r4(F(1, K + 1)), r4(F(K, 2)), r4(lam * (1 - F(1, K + 1))), r4(F(K, 2) / (lam * (1 - F(1, K + 1))))}
assert p10 == {0.1, 4.5, 7.2, 0.625}
d15 = set()
for k in range(1, 7):
    for i in range(9):
        rate = F(i, 4)
        weights = [rate ** n for n in range(k + 1)]
        total = sum(weights)
        probs = [w / total for w in weights]
        block = probs[-1]
        pop = sum(n * p for n, p in enumerate(probs))
        thr = rate * (1 - block)
        d15 |= {r4(v) for v in probs + [block, pop, thr]}
        if thr:
            d15.add(r4(pop / thr))
if p10 & d15:
    failures.append(('P10 reachable in D15', p10 & d15))

# Practice 13: worker 0 = 14, worker 1 = 4 x 1.5, new job 3.5
p13 = {17.5, 9.5}
assert 14 + 3.5 == 17.5 and 4 * 1.5 + 3.5 == 9.5
d19 = {float(w0 + 2) for w0 in range(13)} | {4.0}
if p13 & d19:
    failures.append(('P13 reachable in D19', p13 & d19))

# Practice 14: deadline 8, elapsed 1.5, queue 3.5, service 2.25
finish = 1.5 + 3.5 + 2.25
p14 = {finish, 8 - finish}
assert finish == 7.25
d20 = set()
for k in range(9):
    estimate = k * 0.5
    d20 |= {3 + estimate, 2 - estimate}
if p14 & d20:
    failures.append(('P14 reachable in D20', p14 & d20))

print('P7', sorted(p7), 'P10', sorted(p10), 'P13', sorted(p13), 'P14', sorted(p14))
print('FAIL' if failures else 'PASS', failures)
