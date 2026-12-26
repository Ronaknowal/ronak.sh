"""The thermometer taped to the jar: section 1 in numbers.  Every value is invented."""
import math
import sys

GLASS, AIR, PAD = 2.0, 3.0, 18.0       # how hard heat finds each path (kelvin per watt)
RISE, SUN = 0.5, 0.8                   # degrees C: the claimed warming, and the sun's
SCATTER, STEP, READINGS = 0.2, 0.1, 20 # degrees C per reading, display step, readings a side
LAG = 40.0                             # seconds: the thermometer's time constant


def share(wall, second_path):
    """Two things in a row: the meter sits between them and reads the second one's part."""
    return second_path / (wall + second_path)


def scatter_of_difference(scatter, step, readings):
    """Spread of (mean of readings after) - (mean of readings before)."""
    one = math.hypot(scatter, step / math.sqrt(12))      # a display step adds step / sqrt(12)
    return one * math.sqrt(2 / readings)


def values():
    bare, padded = share(GLASS, AIR), share(GLASS, PAD)
    wobble = scatter_of_difference(SCATTER, STEP, READINGS)
    fine = scatter_of_difference(SCATTER, 0.01, READINGS)
    return {
        "glass": GLASS, "air": AIR, "pad": PAD, "rise": RISE, "sun": SUN, "scatter": SCATTER, "step": STEP,
        "readings": READINGS, "lag": LAG,
        "share": bare, "sharePadded": padded,
        "arrives": RISE * bare, "sunArrives": SUN * bare,
        "arrivesPadded": RISE * padded, "sunArrivesPadded": SUN * padded,
        "stepSpread": STEP / math.sqrt(12),
        "wobblePlain": SCATTER * math.sqrt(2 / READINGS), "wobble": wobble, "wobbleFine": fine,
        "fineGain": wobble / fine - 1,
        "above": RISE * bare / wobble,
        "ratio": RISE / SUN,
        "lagAfter": {str(t): 1 - math.exp(-t / LAG) for t in (40, 60, 120)},
    }


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    v = values()
    print(f"share with bare glass: {AIR:.0f} / ({GLASS:.0f} + {AIR:.0f}) = {v['share']:.2f}")
    print(f"share under a foam pad: {PAD:.0f} / ({GLASS:.0f} + {PAD:.0f}) = {v['sharePadded']:.2f}")
    print(f"{RISE} C inside arrives as {v['arrives']:.2f} C; the sun's {SUN} C arrives as {v['sunArrives']:.2f} C")
    print(f"under the pad: {v['arrivesPadded']:.2f} C and {v['sunArrivesPadded']:.2f} C; their ratio stays {v['ratio']:.3f}")
    print(f"a display step of {STEP} C adds {v['stepSpread']:.3f} C of spread to one reading")
    print(f"difference of two averages of {READINGS}: {v['wobblePlain']:.3f} C from the scatter alone, {v['wobble']:.4f} C with the steps")
    print(f"the {v['arrives']:.2f} C stands {v['above']:.1f} times above that")
    print(f"with a display that steps by 0.01 C: {v['wobbleFine']:.4f} C, better by {100 * v['fineGain']:.1f} %")
    print("after a sudden change the thermometer shows " + ", ".join(f"{100 * v['lagAfter'][t]:.0f} % after {t} s" for t in ("40", "60", "120")))
