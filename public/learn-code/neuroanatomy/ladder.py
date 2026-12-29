"""The ladder of the felt catch, the ruler as a clock, exchange rates and tolerances.

No randomness.  Markers: [source] a paper's number, [choice] ours, [ours] arithmetic.

    python ladder.py
"""
import math
import sys

G = 9.80665                                    # m/s^2, standard gravity, exact by definition

# [source] Dziadkowiak et al. 2021, Table 3, 50 healthy controls, electrical stimulus on
# the median nerve (the paper does not say where on the arm); arrival times in ms
N9, N13, N20, N20_SD = 9.77, 13.14, 19.27, 1.08
# [source] Cantone et al. 2023, Table 1: intercept, male, per cm of height, per year, SD (ms)
HAND = {"roots to muscle": (2.145, 0.794, 0.059, 0.028, 0.954),
        "cortex to roots": (4.707, 0.000, 0.009, -0.005, 0.873),
        "cortex to muscle": (6.217, 0.682, 0.072, 0.024, 1.115)}
FOOT = {"roots to muscle": (0.206, 0.000, 0.067, 0.027, 1.278),
        "cortex to roots": (7.363, 0.358, 0.036, 0.011, 1.598),
        "cortex to muscle": (7.748, 0.390, 0.102, 0.037, 1.905)}
H, A = 170.0, 30.0                             # [choice] reference person, coded female
EXAMPLE_MM = 175.0                             # [choice] an example catch; nobody was timed by us
MUSCLE = [10.0, 20.0, 30.0, 60.0, 120.0]       # [choice] values for the hand's muscle leg, which no source of ours times
NERVE_SPEED = (50.0, 70.0)                     # [choice] m/s, for one comparison only
RIBBON = 2.5                                   # [choice] mm


def model(c, h=H, a=A, male=0):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


def fall_ms(mm):
    return math.sqrt(2 * mm / 1000 / G) * 1000


def fall_mm(ms):
    return 0.5 * G * (ms / 1000) ** 2 * 1000


def three_legs(h=H, a=A, male=0):
    return N20 + model(HAND["cortex to roots"], h, a, male) + model(HAND["roots to muscle"], h, a, male)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print("THE RULER AS A CLOCK  [ours], d = g t^2 / 2")
    for ms in (100, 150, 200, 250):
        print(f"   {ms} ms  ->  {fall_mm(ms):6.1f} mm")
    for mm in (50, 100, 150, 175, 200, 300):
        print(f"   {mm} mm  ->  {fall_ms(mm):6.1f} ms")
    t = fall_ms(EXAMPLE_MM)
    v = G * t / 1000
    print(f"   at {t:.1f} ms the ruler moves {v:.3f} mm per ms; one mm of ruler is {1/v:.3f} ms")

    print("\nTHE THREE TIMED LEGS  (170 cm, 30 years)")
    cm, pm = model(HAND["cortex to roots"]), model(HAND["roots to muscle"])
    print(f"   stations of the way in: plexus {N9} ms, cervical cord {N13} ms, sensory cortex {N20} ms")
    print(f"   stimulus -> sensory cortex   {N20:6.2f} ms   SD {N20_SD}")
    print(f"   motor cortex -> C7 roots     {cm:6.2f} ms   SD {HAND['cortex to roots'][4]}")
    print(f"   C7 roots -> hand muscle      {pm:6.2f} ms   SD {HAND['roots to muscle'][4]}")
    nerve = three_legs()
    print(f"   three legs together          {nerve:6.2f} ms")
    for name, limb in (("hand", HAND), ("foot", FOOT)):
        s = model(limb["cortex to roots"]) + model(limb["roots to muscle"])
        w = model(limb["cortex to muscle"])
        print(f"   check, {name}: two legs added {s:.3f} ms, whole row {w:.3f} ms, difference {s - w:+.3f} ms")

    print("\nTHE LEG NO SOURCE OF OURS TIMES, AND WHAT IS LEFT OF AN EXAMPLE CATCH")
    print(f"   example catch {EXAMPLE_MM:.0f} mm = {t:.1f} ms; the catch caps the muscle leg at "
          f"{t:.1f} - {nerve:.1f} = {t - nerve:.1f} ms")
    for m in MUSCLE:
        acc = nerve + m
        print(f"   muscle leg {m:5.0f} ms: accounted {acc:6.1f} ms, unaccounted {t - acc:6.1f} ms "
              f"({(t - acc) / t * 100:4.1f} % of the catch); longest leg: "
              f"{'muscle' if m > N20 else 'the way in'}")

    print("\nEXCHANGE RATES")
    slope = HAND["roots to muscle"][2] + HAND["cortex to roots"][2]
    fslope = FOOT["roots to muscle"][2] + FOOT["cortex to roots"][2]
    print(f"   hand: {slope:.3f} ms per cm of body height (two legs added), "
          f"{HAND['roots to muscle'][2] / slope * 100:.0f} % of it below the roots; "
          f"whole row {HAND['cortex to muscle'][2]}")
    print(f"   foot: {fslope:.3f} ms per cm of body height, "
          f"{FOOT['roots to muscle'][2] / fslope * 100:.0f} % of it below the roots")
    print(f"   hand: {slope * 100:.1f} microseconds per mm of BODY HEIGHT (not of nerve)")
    print(f"   one mm of nerve at {NERVE_SPEED[0]:.0f} to {NERVE_SPEED[1]:.0f} m/s: "
          f"{1000 / NERVE_SPEED[0]:.1f} to {1000 / NERVE_SPEED[1]:.1f} microseconds")
    print(f"   body: {10 / slope:.0f} mm of height for one ms; ruler: {v:.2f} mm for one ms; "
          f"ratio {10 / slope / v:.0f}")
    print(f"   one mm of ruler = {1 / v / slope:.1f} cm of body height")

    print("\nTOLERANCES: the error that fills the room")
    lat = HAND["cortex to muscle"]
    print(f"   timing: {lat[4]} ms / {lat[2]} ms per cm = {lat[4] / lat[2] * 10:.0f} mm of body height")
    print(f"   ribbon of {RIBBON} mm: the middle third is {RIBBON / 3:.3f} mm wide; a point aimed at "
          f"its middle may be off by {RIBBON / 6:.3f} mm")
    print(f"   a READING of the thickness may be off by {RIBBON / 3:.3f} mm before half of it leaves")

    print("\nTHE PRICE OF TIMING  (two groups of catches, 95 %, power 80 %, one catch SD 18 ms)")
    for d in (5, 10, 20, 40):
        n = 2 * (1.959964 + 0.841621) ** 2 * 18.0277 ** 2 / d ** 2
        print(f"   to see {d:2d} ms: {math.ceil(n)} catches in each group")
