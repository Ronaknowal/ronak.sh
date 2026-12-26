"""One large island: a photograph has a north number and a height number, both bell-shaped, independent, spread 1.
Between partners north has the correlation r1 and height r2. Which pair of outputs agrees best?
Everything is a sum over a grid; nothing is drawn at random and nothing is trained.

python -B two_rates.py          (NumPy only, under a minute)
"""
import math
import os
from statistics import NormalDist

os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np

n = 100_000
P = (np.arange(n) + .5) / n


def cdf(x):
    return np.array([.5 * math.erfc(-v / math.sqrt(2)) for v in np.ravel(x)]).reshape(np.shape(x))


GRID = np.linspace(-9, 9, 180001)
Z = np.interp(P, cdf(GRID), GRID)                                 # n equally likely values of a bell-shaped number
NEAR = np.exp(np.linspace(math.log(1e-7), math.log(9), 40001))   # distances, dense near 0
RANK = np.interp(2 * cdf(NEAR) - 1, cdf(GRID), GRID)              # the bell value with the same rank


def distance(north, floor=0.):
    """Distance from the middle, made bell-shaped by its rank. `floor` treats everything nearer than this alike."""
    return np.interp(np.log(np.maximum(np.abs(north), max(floor, 1e-7))), np.log(NEAR), RANK)


def side(north, width=0.):
    """-1 in the south, +1 in the north; with a width it is a steep ramp instead of a jump."""
    return np.sign(north) if width == 0 else np.clip(north / width, -1, 1)


def correlation(g, r, degrees=700):
    """Correlation of g(north) between partners. Every function of a bell-shaped number is a sum of Hermite polynomials;
    the one of degree d keeps the share r ** d between partners."""
    if g not in SHARES:
        values = g(Z)
        before, now, c = np.zeros(n), np.ones(n), []
        for d in range(degrees):
            c.append((values * now).mean())
            before, now = now, (Z * now - math.sqrt(d) * before) / math.sqrt(d + 1)
        SHARES[g] = np.array(c[1:]) ** 2 / values.var()
    return float((SHARES[g] * r ** np.arange(1, degrees)).sum())


SHARES = {}


def size_of_height(r):
    """Average of |height| x |partner's height|."""
    return 2 / math.pi * (math.sqrt(1 - r * r) + r * math.asin(r))


def side_exact(r):
    return 2 / math.pi * math.asin(r)


def fold(r1, r2):
    return correlation(distance, r1) + side_exact(r1) * size_of_height(r2)


def crossing(r1):
    """Below this rate of height the fold agrees better than the truth. None if it never does."""
    a, b = correlation(distance, r1), side_exact(r1)
    gain = lambda r2: a + b * size_of_height(r2) - r1 - r2
    if gain(0) <= 0:
        return None
    low, high = 0., r1
    while high - low > 1e-6:
        middle = (low + high) / 2
        low, high = (middle, high) if gain(middle) > 0 else (low, middle)
    return low


T = np.linspace(-5, 5, 17)
BELL = np.exp(-T ** 2 / 2)
WEIGHT = BELL * np.r_[.5, np.ones(15), .5] * (T[1] - T[0])


def gap(values, shrink=0.):
    """The bell test for one side; `shrink` adds an independent bell-shaped part with this spread."""
    return float(sum(w * abs((np.exp(1j * t * values) * np.exp(-(t * shrink) ** 2 / 2)).mean() - b) ** 2 for t, b, w in zip(T, BELL, WEIGHT)))


def bell_gap(first, size, sides=90):
    """The bell test for the pair (first, side x size x |height|), unlimited photographs, average over all sides.
    Side times |height| is itself bell-shaped, and the distance from the middle does not depend on the side."""
    few = Z[12::25]
    a, s = first(few), size(few)
    a, s = (a - a.mean()) / a.std(), s / math.sqrt((s ** 2).mean())
    return float(np.mean([gap(math.cos(u) * a, math.sin(u) * s) for u in np.pi * np.arange(sides) / sides]))


if __name__ == "__main__":
    print("sum of the two correlations between partners, r1 = 0.9")
    for r2 in (.9, .5, .2):
        print(f"   height {r2}: truth {.9 + r2:.3f}, square {.9 + .81:.3f}, fold {fold(.9, r2):.3f}")
    print(f"   parts of the fold: distance {correlation(distance, .9):.3f}, side {side_exact(.9):.3f}")
    print("\nrate of height below which the fold beats the truth")
    for r1 in (.5, .7, .8, .9, .95, .99):
        c = crossing(r1)
        print(f"   north {r1}: {'never' if c is None else f'{c:.3f}'}")

    print("\na fold without a jump: steep ramp instead of the two sides, everything nearer than the floor treated alike (r1 = 0.9, r2 = 0.2)")
    for width, floor in ((0., 0.), (.05, 0.), (.05, .005), (.2, .02)):
        first, ramp = (lambda x, f=floor: distance(x, f)), (lambda x, w=width: side(x, w))
        agree = correlation(first, .9) + correlation(ramp, .9) * size_of_height(.2)
        print(f"   ramp {width}, floor {floor}: agreement {agree:.3f}, bell test {bell_gap(first, lambda x: np.abs(ramp(x))):.5f}")

    first = distance(Z)
    print("\nreading north from the fold with a straight line: explained %.3f" % ((first * Z).mean() ** 2 + ((np.abs(Z)).mean() ** 2) * (2 / math.pi)))
    print("bell test of north and its square: %.3f" % np.mean([gap(math.cos(a) * Z[12::25] + math.sin(a) * (Z[12::25] ** 2 - 1) / math.sqrt(2)) for a in np.pi * np.arange(180) / 180]))
