"""Recompute every number in the lesson's practice solutions. Run: python -B practice_check.py"""
import math

# 1. Temperature by hand
s = [0.81, 0.77, 0.42]
for tau in (0.5, 0.02):
    z = [v / tau for v in s]
    m = max(z)
    e = [math.exp(v - m) for v in z]
    p = [v / sum(e) for v in e]
    print(f"P1 tau={tau}: p={[round(v, 4) for v in p]} loss={-math.log(p[0]):.4f} share2={p[1] / (p[1] + p[2]):.4f} rel={[round(v, 4) for v in e]}")

# 2. Normalise or not
print(f"P2 right {0.68:.3f} unrelated {0.45 * 2.2:.3f} gap {0.45 * 2.2 - 0.68:.3f}")

# 4. Expected layers
N, M = 3e6, 24
print("P4 layers", [round(N / M ** j, 2) for j in range(1, 6)], "log_M N", round(math.log(N) / math.log(M), 2))
links = lambda M: 4 * (2 * M + M / (M - 1))
print(f"P4 links/vector {links(24):.2f} total {links(24) * N / 1e9:.3f} GB")
print("P4 mL=1/ln2 layers", [N / 2 ** j for j in range(1, 3)], "top layer about", round(math.log2(N), 1))
print(f"P4 mL=1/ln2 links: 4*(48 + 24*1) = {4 * (48 + 24)} (expected higher layers with p=1/2 is 1)")

# 5. Legal archive sizing
N, d = 40e6, 1280
for name, b, Mx in (("f32 M32", 4, 32), ("f16 M16", 2, 16), ("int8 M16", 1, 16)):
    per = b * d + links(Mx)
    print(f"P5 {name}: {per:.1f} B/vector, {per * N / 1e9:.1f} GB")
print(f"P5 links M32 {links(32):.1f}, M16 {links(16):.1f}")
print(f"P5 embedding cost: {N * 350:.3e} tokens -> ${N * 350 / 1e6 * 0.05:,.0f}")

# 6. Tenant shares
print(f"P6 tenant A {4.8e6 / 12e6:.1%}, tenant B {30000 / 12e6:.2%}")
