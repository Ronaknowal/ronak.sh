"""Real reward and bonus as two streams: which one stops when the evening ends? Exact."""
g = 0.95
SOFA = 0.1 / (1 - g)                        # a bonus of 0.1 a step for ever


def ladder(loft, runs_on):
    """The ladder works one time in five and shows a loft worth `loft` once; else the evening ends."""
    v = SOFA
    for _ in range(5000):
        climb = 0.2 * (loft + g * SOFA) + (0.8 * g * v if runs_on else 0)
        v = max(0.1 + g * v, climb)
    return climb, 0.1 + g * v


def limit(runs_on):
    lo, hi = 0.0, 100.0
    for _ in range(60):
        mid = (lo + hi) / 2
        climb, sit = ladder(mid, runs_on)
        lo, hi = (lo, mid) if climb > sit + 1e-9 else (mid, hi)
    return hi


if __name__ == "__main__":
    print(f"sitting on the sofa is worth {SOFA:.1f} in bonus")
    for runs_on in (False, True):
        print(f"bonus return {'runs on after a fall' if runs_on else 'stops at a fall     '}: climb if the loft pays more than {limit(runs_on):.2f}")
    near, far = g ** 3, 3 * g ** 16
    print(f"real reward, stops at the end:  1 after 4 steps {near:.2f}, 3 after 17 steps {far:.2f}")
    print(f"real reward, runs on:           1 after 4 steps {near / (1 - g ** 4):.2f}, 3 after 17 steps {far / (1 - g ** 17):.2f}")
    real, bonus = (1.0, 0.0), (0.0, 0.9)
    print(f"two maxima {max(real) + max(bonus):.1f}, best sum {max(a + b for a, b in zip(real, bonus)):.1f}")
