"""One ball, a still paddle, and many ways to compute the same bounce."""
import math
import numpy as np
from paddle_ball import G, KEEP, corrected_step, rise_height, soft_contact, spring_step


def rises(step, drops, h, bounces=1):
    """Height that each ball reaches after each bounce, one row per bounce."""
    z, u, y = np.array(drops, dtype=float), np.zeros(len(drops)), np.zeros(len(drops))
    count, top = np.zeros(len(drops), dtype=int), np.full((bounces, len(drops)), np.nan)
    while (count < bounces).any():
        before = u
        z, u, y = step(z, u, y)
        left = (z > 0) & (u > 0) & ~np.isfinite(top[np.minimum(count, bounces - 1), np.arange(len(z))])
        top[count[left], np.flatnonzero(left)] = rise_height(z, u)[left]
        turned = (before > 0) & (u <= 0) & (z > 0) & (count < bounces)
        count += turned & np.isfinite(top[np.minimum(count, bounces - 1), np.arange(len(z))])
    return top


def spring(h, rule, keep=KEEP, contact_time=0.02):
    k, c = soft_contact(contact_time, keep)
    return lambda z, u, y: spring_step(z, u, y, 0.0, h, k, c, rule)


def row(values):
    return "  ".join(f"{v:.3f}" for v in values)


if __name__ == "__main__":
    k, c = soft_contact(0.02)
    omega = math.sqrt(k)
    print(f"20 ms contact: k = {k:.0f} 1/s^2, c = {c:.2f} 1/s, omega = {omega:.1f} rad/s")
    print(f"at rest the ball sinks {1000 * G / k:.2f} mm\n")

    print("1. Dropped from 1 m: heights after bounces 1 to 5")
    print(f"   wanted                  {row(KEEP ** (2 * i) for i in range(1, 6))}")
    for rule, h in (("move first", 0.001), ("move first", 0.0005), ("speed first", 0.001), ("runge-kutta", 0.001)):
        print(f"   {rule:<11} h = {1000 * h:.1f} ms  {row(rises(spring(h, rule), [1.0], h, 5)[:, 0])}")

    print("\n2. No loss wanted (factor 1), move first: height gained in one bounce, 201 drops from 0.5 to 1.5 m")
    drops = np.linspace(0.5, 1.5, 201)
    print("   h (ms)   exp(pi omega h)   median of 201")
    for h in (0.0005, 0.001, 0.002, 0.005):
        ratio = rises(spring(h, "move first", 1.0), drops, h)[0] / drops
        print(f"   {1000 * h:<6}   {math.exp(math.pi * omega * h):6.2f}            {np.median(ratio):.2f}")
    print(f"   with loss {KEEP}: energy grows when h > {-2000 * math.log(KEEP) / (math.pi * omega):.2f} ms (estimate)")
    for h in (0.0007, 0.0008, 0.0009, 0.001):
        ratio = rises(spring(h, "move first"), drops, h)[0] / drops
        print(f"   h = {1000 * h:.1f} ms: a bounce returns {np.median(ratio):.3f} of the height (median)")

    print("\n3. Where in a step does the ball touch? Height after one bounce / drop height, 201 drops")
    print("   wanted   rule          h (ms)   lowest   median   highest")
    for keep in (1.0, KEEP):
        for h in (0.001, 0.005, 0.01):
            for rule in ("speed first", "runge-kutta"):
                ratio = rises(spring(h, rule, keep), drops, h)[0] / drops
                print(f"   {keep**2:.2f}     {rule:<11}   {1000 * h:<4.0f}     {ratio.min():.3f}    {np.median(ratio):.3f}    {ratio.max():.3f}")
    print(f"   speed first is stable on this spring below h = 2 / omega = {2000 / omega:.1f} ms")

    print("\n4. Speed corrected once per step: height after one bounce / drop height, 201 drops")
    for h in (0.01, 0.005, 0.0025):
        ratio = rises(lambda z, u, y: corrected_step(z, u, y, 0.0, h), drops, h)[0] / drops
        print(f"   h = {1000 * h:<4} ms   lowest {ratio.min():.3f}   median {np.median(ratio):.3f}   highest {ratio.max():.3f}")
