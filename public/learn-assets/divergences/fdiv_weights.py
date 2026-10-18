import math

from fdiv_comparisons import comparisons, kl

p = [0.9, 0.1]
for q in ([0.9, 0.1], [0.99, 0.01], [0.999, 0.001]):
    weights = [a / b for a, b in zip(p, q)]
    mean = math.fsum(b * w for b, w in zip(q, weights))
    variance = math.fsum(b * (w - mean)**2 for b, w in zip(q, weights))
    print("Proposal:", q, "weights:", [round(w, 6) for w in weights])
    print("Mean / variance / chi-squared:", round(mean, 6), round(variance, 6), round(comparisons(p, q)["chi squared"], 6))
    assert math.isclose(variance, comparisons(p, q)["chi squared"], abs_tol=1e-12)
q = [0.5, 0.3, 0.2]
direction = [1, -1, 0]
quadratic = sum(v*v / mass for v, mass in zip(direction, q))
for epsilon in [0.02, 0.01, 0.001]:
    nearby = [mass + epsilon * v for mass, v in zip(q, direction)]
    ratio = kl(nearby, q) / (epsilon**2 * quadratic / 2)
    print("Local KL / half chi-square at epsilon:", epsilon, round(ratio, 6))
