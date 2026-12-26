"""N2 rework 1: the ladder with the muscle leg as a RANGE, and the tolerances.

No randomness. Markers: [source] a paper's number, [choice] ours, [ours] arithmetic.
Run:  python -I rework_ladder.py
"""
import sys
import math

sys.stdout.reconfigure(encoding="utf-8")
G = 9.80665                                   # m/s^2, exact by definition

# [source] Dziadkowiak 2021 Table 3, 50 controls, median nerve stimulated
# (the paper does not say where on the arm), ms
N9, N13, N20, N20_SD = 9.77, 13.14, 19.27, 1.08
# [source] Cantone 2023 Table 1 (page image): intercept, male, height cm, age y, SD
CMCT = (4.707, 0.0, 0.009, -0.005, 0.873)
PMCT = (2.145, 0.794, 0.059, 0.028, 0.954)
LAT = (6.217, 0.682, 0.072, 0.024, 1.115)     # whole cortex-to-muscle latency, hand
H, A = 170.0, 30.0                            # [choice] reference person, female coding


def model(c, h=H, a=A, male=0):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


cm, pm = model(CMCT), model(PMCT)
nerve = N20 + cm + pm
print("THE LADDER WITHOUT THE MUSCLE (170 cm, 30 y)")
print(f"   stimulus on the median nerve -> sensory cortex   {N20:6.2f} ms  (SD {N20_SD})")
print(f"   motor cortex -> C7 roots                          {cm:6.2f} ms  (SD {CMCT[4]})")
print(f"   C7 roots -> hand muscle                           {pm:6.2f} ms  (SD {PMCT[4]})")
print(f"   accounted part, three legs                        {nerve:6.2f} ms")
sd_nerve = math.sqrt(N20_SD**2 + CMCT[4]**2 + PMCT[4]**2)
print(f"   SD if the three were independent (they come from two studies): {sd_nerve:.2f} ms")

print("\nTHE MUSCLE LEG AS A RANGE  (spread between people [choice]: 14 % of its value)")
print("   example catch [choice]: 175 mm, which is "
      f"{math.sqrt(2*0.175/G)*1000:.1f} ms")
T = math.sqrt(2 * 0.175 / G) * 1000
print(f"   {'muscle leg':>11s} {'accounted':>10s} {'unaccounted':>12s} {'share of catch':>15s} "
      f"{'muscle share of variance':>25s} {'largest leg':>12s}")
for m in [8.5, 11.0, 20.0, 30.0, 49.73, 60.0, 125.0]:
    acc = nerve + m
    var_m = (0.14 * m) ** 2
    share = var_m / (var_m + sd_nerve**2)
    big = "muscle" if m > N20 else "afferent"
    print(f"   {m:8.2f} ms {acc:7.1f} ms {T-acc:9.1f} ms {(T-acc)/T*100:13.1f} % "
          f"{share*100:23.1f} % {big:>12s}")

print("\nEXCHANGE RATES")
slope_legs = PMCT[2] + CMCT[2]                # ms per cm of body height, two legs added
print(f"   hand, two legs added: {slope_legs:.3f} ms per cm of body height; "
      f"whole-latency row: {LAT[2]:.3f}")
print(f"   = {slope_legs*100:.1f} us per mm of BODY HEIGHT (not of nerve)")
for v in (50.0, 70.0):
    print(f"   one mm of nerve at {v:.0f} m/s takes {1000.0/v:.1f} us")
v189 = G * T / 1000.0                          # mm per ms
print(f"   ruler at {T:.1f} ms moves {v189:.3f} mm per ms; one mm of ruler = {1/v189:.3f} ms")
print(f"   body: one ms = {10/slope_legs:.0f} mm of height; ruler: one ms = {v189:.2f} mm")
print(f"   ratio of the two = {10/slope_legs/v189:.0f}")
print(f"   one mm of ruler = {1/v189/slope_legs:.1f} cm of body height")

print("\nTOLERANCES: how large an error fills the room")
print(f"   timing, whole-latency row: {LAT[4]} ms / {LAT[2]} ms per cm = "
      f"{LAT[4]/LAT[2]*10:.0f} mm of body height")
print(f"   (two legs' SDs added, {math.sqrt(CMCT[4]**2+PMCT[4]**2):.3f} ms / {slope_legs}: "
      f"{math.sqrt(CMCT[4]**2+PMCT[4]**2)/slope_legs*10:.0f} mm;"
      f" smaller leg's SD alone: {CMCT[4]/slope_legs*10:.0f} mm)")
t = 2.5
print(f"   ribbon {t} mm: the middle third is {t/3:.3f} mm wide, so a tip aimed at its middle")
print(f"   may be off by {t/6:.3f} mm. Ratio of the tolerances: {LAT[4]/LAT[2]*10/(t/6):.0f}")
print(f"   1 mm of body height is 1/{LAT[4]/(LAT[2]/10):.0f} of the latency SD "
      f"(with the old pairing .873/.068: 1/{0.873/(slope_legs/10):.0f})")
