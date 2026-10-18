import math

from fdiv_comparisons import comparisons

for p, q in [([0.7, 0.2, 0.1], [0.4, 0.5, 0.1]), ([1, 0], [0, 1])]:
    print("P, Q:", p, q)
    print({name: round(value, 6) for name, value in comparisons(p, q).items()})
left, middle, right = [1, 0], [0.5, 0.5], [0, 1]
direct = comparisons(left, right)["JS"]
leg = comparisons(left, middle)["JS"]
print("JS direct / two legs:", round(direct, 6), round(2 * leg, 6))
print("sqrt(JS) direct / two legs:", round(math.sqrt(direct), 6), round(2 * math.sqrt(leg), 6))
