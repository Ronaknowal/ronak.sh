"""Recompute the changed practice answers with exact fractions (python -B practice-check.py)."""
from fractions import Fraction as F


def mass(p, q):
    common = [min(a, b) for a, b in zip(p, q)]
    deficit = [max(a - b, 0) for a, b in zip(p, q)]
    rejected = sum(deficit)
    return common, deficit, rejected, [d / rejected for d in deficit]


out = {}
# 2
c, d, r, rep = mass([F(15, 100), F(25, 100), F(60, 100)], [F(0), F(55, 100), F(45, 100)])
assert c == [0, F(1, 4), F(9, 20)] and r == F(3, 10) and rep == [F(1, 2), 0, F(1, 2)]
out[2] = (c, r, rep, r * rep[0])
# 3
out[3] = F(9, 100) / F(25, 100)
assert out[3] == F(36, 100)
# 7
p = [F(5, 9), F(4, 9), F(0)]
c, d, r, rep = mass(p, [F(3, 10), F(2, 10), F(5, 10)])
assert d == [F(23, 90), F(22, 90), 0] and r == F(1, 2) and rep == [F(23, 45), F(22, 45), 0]
out[7] = (p, d, rep)
# 10, 11
tails = [F(8, 10), F(8, 10) * F(5, 10), F(8, 10) * F(5, 10) * F(25, 100)]
accepted = sum(tails)
assert tails == [F(4, 5), F(2, 5), F(1, 10)] and accepted == F(13, 10)
emitted = 1 + accepted
baseline = 10 * emitted
out[10] = (tails, accepted, emitted)
out[11] = (baseline, float(baseline / 21), float(baseline / 24))
assert abs(float(baseline / 21) - 1.09524) < 5e-6 and abs(float(baseline / 24) - 0.95833) < 5e-6
# 12
e12 = 1 + F(9, 10) + F(9, 10) * F(75, 100)
assert e12 == F(2575, 1000)
assert all(abs(1 + a / 100 + (a / 100) ** 2 - 2.575) > 0.002 for a in range(101))
out[12] = (e12, float(10 / e12), float(30 / e12))
for k, v in out.items():
    print(k, v)
