"""Going downhill on x*x/2 with the slope of an older place.   python old_gradient.py"""
import math

import numpy as np


def walk(alpha, lag, steps):
    x = [1.0] * (lag + 1)
    for _ in range(steps):
        x.append(x[-1] - alpha * x[-1 - lag])       # the slope at x is x; the worker read x[-1 - lag]
    return x[lag:]


def factor(alpha, lag):
    """Long-run change of size per update: the largest root of z^(lag+1) = z^lag - alpha."""
    if lag == 0:
        return abs(1 - alpha)
    c = np.zeros(lag + 2)
    c[0], c[1], c[-1] = 1, -1, alpha
    return max(abs(np.roots(c)))


def largest_step(lag):
    return 2 * math.cos(lag * math.pi / (2 * lag + 1))


if __name__ == "__main__":
    for alpha, lag in ((1, 0), (1, 1), (0.25, 1), (1.2, 1)):
        print(f"alpha {alpha:<5} lag {lag}:", " ".join(f"{0 if abs(x) < 5e-13 else x:.2f}" for x in walk(alpha, lag, 10)))
    print("\nlag   largest step that settles   best step   shrink per update at the best step")
    for lag in (0, 1, 4, 8, 32):
        limit = largest_step(lag)
        assert factor(0.999 * limit, lag) < 1 < factor(1.001 * limit, lag)
        best = lag**lag / (lag + 1) ** (lag + 1) if lag else 1.0
        print(f"{lag:3d} {limit:22.3f} {best:17.3f} {lag / (lag + 1):22.3f}")
