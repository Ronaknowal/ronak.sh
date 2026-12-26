"""Practice 7: the second maker is rare. Who pays for one bell?"""
import numpy as np
from clocks import CENTRE, CELL, INSIDE, MEANS, READINGS, WOBBLE, belief, mark
from scipy.stats import norm

for rare in (0.5, 0.1):
    share, centre = [1 - rare, rare], [-CENTRE, CENTRE]
    middle = (1 - 2 * rare) * -CENTRE                                    # one bell with the same middle and spread
    spread = np.sqrt(INSIDE**2 + 4 * rare * (1 - rare) * CENTRE**2)
    truth = belief(MEANS, share, centre, [INSIDE] * 2)
    bell = belief(MEANS, 1, middle, spread)
    cover = mark(bell, truth)[0]
    sd = np.sqrt(INSIDE**2 + WOBBLE**2 / READINGS)
    first, second = (s * norm.pdf(MEANS, c, sd) * CELL for s, c in zip(share, centre))
    print(f"share {rare:.0%}: bell middle {middle:.2f}, spread {spread:.2f}, cover in total {(first + second) @ cover:.1%}")
    for low, high in ((-9, -2), (-2, 0), (0, 2), (2, 9)):
        cell = (MEANS > low) & (MEANS < high)
        weight = (first + second) * cell
        print(f"   mean of readings {low:2d} to {high:2d}: {weight.sum():5.1%} of the clocks, cover {weight @ cover / weight.sum():.1%}")
    # by maker: the readings of each maker's clocks, and the results of that maker
    for name, c in (("first", -CENTRE), ("second", CENTRE)):
        own = mark(bell, belief(MEANS, 1, c, INSIDE))[0]
        print(f"   clocks of the {name} maker: cover {norm.pdf(MEANS, c, sd) * CELL @ own:.1%}")
