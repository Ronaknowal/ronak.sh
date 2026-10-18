import math

from fdiv_comparisons import comparisons, kl

p, q = [0.7, 0.2, 0.1], [0.4, 0.5, 0.1]
truth = kl(p, q)
for scale, offset in [(0, 0), (1, 0), (1, 0.5), (0.5, -1)]:
    scores = [1 + scale * math.log(a / b) + offset for a, b in zip(p, q)]
    bound = math.fsum(a * t - b * math.exp(t - 1) for a, b, t in zip(p, q, scores))
    print("Scale / offset:", scale, offset, "bound / gap:", round(bound, 6), round(truth - bound, 6))
    assert bound <= truth + 1e-12
discriminator = [a / (a + b) for a, b in zip(p, q)]
objective = math.fsum(a * math.log(d) + b * math.log(1 - d) for a, b, d in zip(p, q, discriminator))
reference = -math.log(4) + 2 * comparisons(p, q)["JS"]
print("Optimal discriminator:", [round(d, 6) for d in discriminator])
print("GAN log objective / -ln4+2JS:", round(objective, 6), round(reference, 6))
assert math.isclose(objective, reference, abs_tol=1e-12)
