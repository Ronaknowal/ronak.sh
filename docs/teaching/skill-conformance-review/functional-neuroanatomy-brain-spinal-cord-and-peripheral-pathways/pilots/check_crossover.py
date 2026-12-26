"""N2: the rank rule's accuracy has a closed form. Check it against the simulation.

Claim. Two segments A ~ N(m1, s1) and B ~ N(m2, s2), independent, m2 > m1. A rule
that always names B as the larger is right with probability

    P = Phi( (m2 - m1) / sqrt(s1^2 + s2^2) ).

Conditions: both segments normal, independent, and no third segment in contention.
In pilot_mm.py part (a) the other two segments (central and peripheral motor, about
6 and 13 ms) are never the largest, so the two-way form applies there.

Run:  python -I check_crossover.py
"""
import sys
import math
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
rng = np.random.default_rng(0)
M = 400000

N20_M, N20_SD = 19.27, 1.08
EMD_M, EMD_SD = 49.73, 6.99


def phi(z):
    return 0.5 * (1.0 + math.erf(z / math.sqrt(2.0)))


print(f"{'muscle ms':>10s} {'gap ms':>8s} {'comb SD':>8s} {'gap/SD':>7s} "
      f"{'closed form':>12s} {'simulated':>10s} {'diff':>7s}")
worst = 0.0
for scale in [1.0, 0.6, 0.45, 0.4, 0.35, 0.25, 0.15]:
    m2, s2 = EMD_M * scale, EMD_SD * scale
    m1, s1 = N20_M, N20_SD
    big_is_muscle = m2 > m1
    gap = abs(m2 - m1)
    comb = math.hypot(s1, s2)
    closed = phi(gap / comb) * 100
    a = rng.normal(m1, s1, M)
    b = rng.normal(m2, s2, M)
    sim = (np.mean(b > a) if big_is_muscle else np.mean(a > b)) * 100
    worst = max(worst, abs(closed - sim))
    print(f"{m2:10.1f} {gap:8.2f} {comb:8.2f} {gap/comb:7.2f} "
          f"{closed:11.1f}% {sim:9.1f}% {closed-sim:+7.2f}")
print(f"\nlargest disagreement between closed form and simulation: {worst:.2f} points")
print(f"PASS: {worst < 0.5}")

print("\nWhere the rank rule stops being worth trusting:")
for target in (0.95, 0.90, 0.75):
    z = {0.95: 1.6449, 0.90: 1.2816, 0.75: 0.6745}[target]
    print(f"   to be right {target*100:.0f}% of the time the two segments must be "
          f"{z:.2f} combined SDs apart")
