"""Two goats, one peg, a stretchy rope: ends, shares, slopes and resting places."""
import numpy as np

STRENGTH, CLOVER, WANTED = np.array([4., 1.]), np.array([9., 0.]), np.array([7., 4.])


def evening(peg, rope):
    """Where each goat stands when clover and rope pull equally hard."""
    return (STRENGTH * CLOVER + rope * peg) / (STRENGTH + rope)


def share(rope):
    """How much of a small move of the peg arrives at each goat."""
    return rope / (STRENGTH + rope)


def miss(places):
    return np.mean((places - WANTED) ** 2) / 2


def after_walk(peg, rope, steps, size=0.1):
    place = np.full(2, float(peg))
    for _ in range(steps):
        place -= size * (STRENGTH * (place - CLOVER) + rope * (place - peg))
    return place


def rest(rope, rule):
    """The peg at which a rule asks for no further move (every rule is linear in the peg)."""
    def asks(peg):
        end = evening(peg, rope)
        return np.mean({"end point": share(rope) * (end - WANTED), "first-order": end - WANTED, "pull only": rope * (peg - end)}[rule])
    return -asks(0.) / (asks(1.) - asks(0.))


if __name__ == "__main__":
    peg, rope, h = 4., 1., 1e-5
    end = evening(peg, rope)
    print("evening places", end, " slopes there", end - WANTED, " shares", share(rope))
    print("felt at the peg", (share(rope) * (end - WANTED)).round(3), " mean %.3f" % np.mean(share(rope) * (end - WANTED)))
    print("moving the peg a hair: %.3f" % ((miss(evening(peg + h, rope)) - miss(evening(peg - h, rope))) / (2 * h)))
    print("\nsteps  places          slope of the walk  formula at that place")
    for steps in (1, 2, 5, 10, 20, 50):
        now = after_walk(peg, rope, steps)
        true = (miss(after_walk(peg + h, rope, steps)) - miss(after_walk(peg - h, rope, steps))) / (2 * h)
        print("%4d   %.3f  %.3f    %.3f             %.3f" % (steps, *now, true, np.mean(share(rope) * (now - WANTED))))
    print("\nrope   end point         first-order       pull only      (peg at rest, miss)")
    for rope in (0.25, 1, 2, 4, 16):
        cells = [(p, miss(evening(p, rope))) for p in (rest(rope, r) for r in ("end point", "first-order", "pull only"))]
        print("%5.2f  " % rope + "    ".join("%6.3f (%.3f)" % c for c in cells))
