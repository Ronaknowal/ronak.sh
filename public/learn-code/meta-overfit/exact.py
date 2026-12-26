"""Exact answers of the invented world, by formula. No random numbers.
python -B exact.py"""
import numpy as np
from scales import SPREAD, FIT_NOISE, WEIGHT

S, V = SPREAD ** 2, 30.0 ** 2 * FIT_NOISE     # variance between scales; variance of a line from three photos


def size(variance):
    """Typical miss in grams from the variances of (zero, stretch)."""
    return float(np.sqrt((np.asarray(variance) * WEIGHT).sum()))


if __name__ == "__main__":
    best = S / (S + V)
    print("One photo of each packet, noise 30 g. Typical miss in grams.")
    print(f"average of all scales            {size(S):5.1f}")
    print(f"the examples alone               {size(V):5.1f}")
    print(f"pull to the average, best trust  {size(S * V / (S + V)):5.1f}   trust {best[0]:.3f} (zero), {best[1]:.3f} (stretch)")
    print("\nlook's share   perfect plain model   look as start, then the best trust")
    for share in (0, 0.25, 0.5, 0.75, 0.9, 1):
        left = (1 - share) * S
        print(f"   {share:4.2f}            {size(left):5.1f}                 {size(left * V / (left + V)):5.1f}")
    print("\nA perfect plain model wins from this share of the look on:")
    for photos in (1, 2, 5):
        v = V / photos
        alone, pull = 1 - size(v) ** 2 / size(S) ** 2, 1 - size(S * v / (S + v)) ** 2 / size(S) ** 2
        print(f"   {photos} photo(s) of each packet: {alone:.3f} against the examples alone, {pull:.3f} against the best pull")
    n = 4
    print(f"\nFour photos of each packet of a past scale; one is the example, three are the judge.")
    print("rule                         score in training   on new photos of past scales")
    print(f"honest use, best trust            {size(S * V / (S + V) + V / (n - 1)):5.2f}                {size(S * V / (S + V)):5.2f}")
    print(f"stored mean                       {size(V / (n * (n - 1))):5.2f}                {size(V / n):5.2f}")
    print(f"stored mean, share -1/{n - 1}            {0:5.2f}                {size(V / n * (n / (n - 1)) ** 2 + V / (n - 1) ** 2):5.2f}")
    print(f"stored mean, best share with fresh photos: +{1 / (n + 1):.3f}, miss {size(V / (n + 1)):.2f}")
    print("\nImagined scales of size tau: the share that training prefers for a stored mean")
    print("  tau    zero   stretch")
    for tau in (0, 0.22, 0.3, 0.35, 0.6, 1, 2, 3):
        T = tau ** 2 * S
        a = (T - V / n) / (T + (n - 1) * V / n)
        print(f" {tau:4.2f}  {a[0]:+.3f}  {a[1]:+.3f}")
