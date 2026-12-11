"""How sure is a quality score computed from a sample of graded answers?

Each sampled answer is graded pass or fail, so a model's pass rate on n answers is a
binomial proportion. The Wilson score interval gives a 95% range for the true pass rate;
it behaves well for small n and rates near 0 or 1. Two models whose true pass rates are
0.82 and 0.78 are graded on 10 and on 1,000 sampled answers each.
"""
import math
import random

Z = 1.959964  # two-sided 95%


def wilson(passes, n, z=Z):
    p = passes / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return centre - half, centre + half


def graded(rate, n, rng):
    return sum(rng.random() < rate for _ in range(n))


def per_arm(p1, p2, z_alpha=Z, z_beta=0.841621):
    """Answers per model to detect p1 vs p2 with a two-sided 5% test and 80% power."""
    return math.ceil((z_alpha + z_beta) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p1 - p2) ** 2)


if __name__ == "__main__":
    rng = random.Random(8)
    for n in (10, 1000):
        print(f"n = {n} graded answers per model")
        for name, rate in (("model A (true 0.82)", 0.82), ("model B (true 0.78)", 0.78)):
            k = graded(rate, n, rng)
            lo, hi = wilson(k, n)
            print(f"  {name}: {k}/{n} = {k / n:.3f}, 95% interval {lo:.3f} to {hi:.3f}")
    print()
    print(f"answers per model to detect 0.82 vs 0.78 (5% test, 80% power): {per_arm(0.82, 0.78)}")
    print(f"answers per model to detect 0.82 vs 0.80: {per_arm(0.82, 0.80)}")
    print()
    qps, share, price = 200, 0.05, 0.003
    print(f"judge cost: {qps} req/s x {share:.0%} x ${price} = ${qps * share * price:.3f}/s = ${qps * share * price * 3600:.0f}/hour")
