"""N2 world: the dropped ruler. Exact answers, printed by the program, not by hand.

A partner holds a ruler vertically; your finger and thumb are open at the 0 mm mark.
They let go without warning. You pinch. The distance that slipped past your fingers
is a clock: d = g t^2 / 2, so the ruler turns milliseconds into millimetres.

g = 9.80665 m/s^2 (standard gravity, exact by definition, CGPM 1901).
Air drag on a falling ruler over 0.2 s is ignored; the error is well under a
millimetre, which the simulation below states rather than assumes away.

Run:  python -I world_ruler.py
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
G = 9.80665

KNOWABLE = 88.14          # from pilot_ladder.py: the sum the sources give
HAND_MS_PER_CM = 0.068    # Cantone 2023 Table 1, FDI PMCT + CMCT height coefficients


def dist_mm(t_s):
    return 0.5 * G * t_s ** 2 * 1000.0


def time_s(d_mm):
    return np.sqrt(2.0 * d_mm / 1000.0 / G)


print("time -> distance")
for t in [0.100, 0.150, 0.189, 0.200, 0.250, 0.300]:
    print(f"   {t*1000:6.0f} ms  ->  {dist_mm(t):7.1f} mm")

print("\ndistance -> time")
for d in [50, 100, 150, 175, 200, 300]:
    print(f"   {d:6.0f} mm  ->  {time_s(d)*1000:7.1f} ms")

T0 = 0.189
rate = G * T0 * 1000.0 / 1000.0      # mm per ms  (= g*t in m/s = mm/ms)
print(f"\nat a {T0*1000:.0f} ms catch the ruler is moving {rate:.3f} mm per ms")
print(f"   one extra millisecond of loop  = {rate:.2f} mm further down the ruler")
print(f"   one extra millimetre of ruler  = {1/rate:.3f} ms of loop")
cm = (1 / rate) / HAND_MS_PER_CM
print(f"   one extra millimetre of ruler  = {cm:.1f} cm of extra body height")
print(f"   (at {HAND_MS_PER_CM:.3f} ms per cm, the hand loop's height coefficient)")

print("\nthe gap the map cannot fill")
for t in [0.150, 0.189, 0.250]:
    print(f"   catch at {dist_mm(t):5.1f} mm = {t*1000:5.1f} ms total; sources account "
          f"for {KNOWABLE:.1f} ms; unaccounted {t*1000-KNOWABLE:5.1f} ms "
          f"({(t*1000-KNOWABLE)/(t*1000)*100:4.1f}%)")

print("\nhow many catches to tell two people apart?")
# day-to-day + reading noise, SD 18 ms (pilot_arms2); two-sample t at 95%, power 80%
for diff_ms in [5, 10, 20, 40]:
    n = 2 * ((1.96 + 0.84) * 18.0 / diff_ms) ** 2
    print(f"   a real difference of {diff_ms:3d} ms needs about {int(np.ceil(n)):4d} "
          f"catches per person ({diff_ms*rate:5.1f} mm on the ruler)")

print("\nair drag, stated rather than assumed away")
# terminal-velocity correction, v_t for a 30 cm plastic ruler falling edge-on ~ 25 m/s
vt = 25.0
t = T0
exact = (vt ** 2 / G) * np.log(np.cosh(G * t / vt)) * 1000.0
print(f"   vacuum {dist_mm(t):.1f} mm vs with drag (terminal speed {vt:.0f} m/s) "
      f"{exact:.1f} mm: a {dist_mm(t)-exact:.1f} mm difference")
print(f"   that is {(dist_mm(t)-exact)/rate:.2f} ms, below the {18.0:.0f} ms noise of a single catch")
