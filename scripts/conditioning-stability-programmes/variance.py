import math
import statistics
from fractions import Fraction

import numpy as np

values = [1e9 + 4.0, 1e9 + 7.0, 1e9 + 13.0, 1e9 + 16.0]
n = len(values)

# One pass, accumulated left to right in float64.
total = total_squares = 0.0
for value in values:
    total += value
    total_squares += value * value
print("one-pass, float64 loop:", (total_squares - total * total / n) / (n - 1))

# The same formula with an exact sum of the stored squares still fails:
# each square was rounded when it was stored (the gap near 1e18 is 128).
squares = [value * value for value in values]
print(
    "stored square - exact square:",
    [int(Fraction(s) - Fraction(v) ** 2) for s, v in zip(squares, values)],
)
print(
    "one-pass, math.fsum:", (math.fsum(squares) - math.fsum(values) ** 2 / n) / (n - 1)
)

# Two passes: subtract the mean first, then square the small deviations.
mean = math.fsum(values) / n
print("two-pass:", math.fsum((value - mean) ** 2 for value in values) / (n - 1))

# Welford: update the mean and the sum of squared deviations one value at a time.
running_mean = m2 = 0.0
for k, value in enumerate(values, start=1):
    delta = value - running_mean
    running_mean += delta / k
    m2 += delta * (value - running_mean)
print("Welford:", m2 / (n - 1))
print("statistics.variance:", statistics.variance(values))
print("numpy var(ddof=1):", float(np.var(values, ddof=1)))
