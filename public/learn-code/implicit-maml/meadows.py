"""Berta alone in four meadows: how far does she really move when the peg moves, and what does the formula say?"""
import numpy as np

PLACES = np.linspace(-6, 16, 2_200_001)
open_field = lambda p: 2 * (p - 9) ** 2
MEADOWS = {
    "open field": open_field,
    "ditch at 7": lambda p: open_field(p) + 3 * np.abs(p - 7),
    "fence at 7": lambda p: np.where(p <= 7 + 1e-9, open_field(p), np.inf),
}


def end(meadow, peg, rope=1.):
    """The place with the lowest goal, by looking at every hundredth of a millimetre."""
    return PLACES[np.argmin(meadow(PLACES) + rope / 2 * (PLACES - peg) ** 2)]


# Two patches, at 0 and 8, with a ridge between them. She walks downhill from the peg.
slope = lambda p: p * (p - 8) * (2 * p - 8) / 64
bend = lambda p: (6 * p ** 2 - 48 * p + 64) / 64


def walk(peg, rope, steps=20_000, size=0.02):
    p = peg
    for _ in range(steps):
        p -= size * (slope(p) + rope * (p - peg))
    return p


def walk_to_ditch(peg, steps, size=0.02):
    """Plain steps in the meadow with the ditch, and the share that the chain rule finds along them."""
    p, share = peg, 1.
    for _ in range(steps):
        p -= size * (4 * (p - 9) + 3 * np.sign(p - 7) + (p - peg))
        share = share - size * (4 * share + (share - 1))
    return p, share


if __name__ == "__main__":
    print("Berta's end, and in brackets how far it moves when the peg moves by 1. The formula says 0.20.")
    print("peg            " + "".join("%9g       " % t for t in (-5, -3, 0, 1, 4)).rstrip())
    for name, meadow in MEADOWS.items():
        print("%-15s" % name + "".join("%9.2f (%.2f)" % (end(meadow, t), (end(meadow, t + .5) - end(meadow, t - .5))) for t in (-5, -3, 0, 1, 4)))
    held = [t for t in np.arange(-5, 5.01, .25) if abs(end(MEADOWS["ditch at 7"], t) - 7) < 1e-4]
    print("ditch: she ends at 7 for pegs from %g to %g" % (held[0], held[-1]))
    (a, share), (b, _) = walk_to_ditch(0., 500), walk_to_ditch(1., 500)
    print("ditch, 500 plain steps: ends at %.2f from peg 0 and %.2f from peg 1; going back through the steps says %.2f" % (a, b, share))
    print("\ntwo patches; downward bend on the ridge %.2f" % bend(4.))
    for rope in (0.25, 2.):
        for peg in (2., 3.9, 4.1, 6.):
            p, h = walk(peg, rope), 1e-4
            true = (walk(peg + h, rope) - walk(peg - h, rope)) / (2 * h)
            print("rope %.2f  peg %.1f  ends at %.3f  moves with the peg %.3f  formula %.3f" % (rope, peg, p, true, 1 / (1 + bend(p) / rope)))
