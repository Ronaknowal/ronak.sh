import math
from itertools import product

from fdiv_comparisons import comparisons, kl

p, q = [0.7, 0.2, 0.1, 0], [0.4, 0.5, 0.1, 0]
events = list(product([0, 1], repeat=4))
gap = lambda mask: math.fsum((a - b) * take for a, b, take in zip(p, q, mask))
best = max(events, key=gap)
tv = comparisons(p, q)["TV"]
accuracy = 0.5 * math.fsum(a if a >= b else b for a, b in zip(p, q))
print("Best event mask:", best)
print("Event gap / TV:", round(gap(best), 6), round(tv, 6))
print("Best equal-prior accuracy:", round(accuracy, 6))
for mapping in ([0, 0, 1, 1], [0, 1, 1, 1]):
    pushed_p = [sum(p[i] for i in range(4) if mapping[i] == group) for group in [0, 1]]
    pushed_q = [sum(q[i] for i in range(4) if mapping[i] == group) for group in [0, 1]]
    values = comparisons(pushed_p, pushed_q)
    print("Map:", mapping, "KL / TV:", round(values["KL"], 6), round(values["TV"], 6))
print("Pinsker lower bound / KL:", round(2 * tv**2, 6), round(kl(p, q), 6))
