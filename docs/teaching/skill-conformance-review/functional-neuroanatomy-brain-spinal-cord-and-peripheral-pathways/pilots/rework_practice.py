"""N2 rework 5: every practice answer is run once before it is printed.
Run:  python -I rework_practice.py
"""
import sys, math
sys.stdout.reconfigure(encoding="utf-8")
G = 9.80665
phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
t = lambda d: math.sqrt(2 * d / 1000 / G) * 1000
print(f"P1  190 mm = {t(190):.2f} ms, 150 mm = {t(150):.2f} ms, change {t(190)-t(150):.2f} ms, "
      f"= {(t(190)-t(150))/0.068:.0f} cm of height at .068 ms/cm")
print(f"P2  foot whole-latency row: 1.905 ms / 0.102 ms per cm = {1.905/0.102*10:.0f} mm of height")
print(f"P3  ribbon 1.8 mm: point may be off by {1.8/6:.2f} mm, a reading by {1.8/3:.2f} mm")
n = 30001
tot = 0.0
for i in range(n):
    g = 10 + 30 * i / (n - 1)
    tot += phi((g - 19.27) / math.sqrt(1.08**2 + (0.14 * g) ** 2))
print(f"P4  muscle group value uniform 10-40 ms: 'always the muscle' right {tot/n*100:.1f} %")
lo, hi = 19.27, 60.0
for _ in range(60):
    m = (lo + hi) / 2
    if (m - 19.27) / math.sqrt(1.08**2 + (0.14 * m) ** 2) < 1.6449:
        lo = m
    else:
        hi = m
print(f"P4  the rule is right 95 % of the time once the muscle's group value passes {lo:.1f} ms")
