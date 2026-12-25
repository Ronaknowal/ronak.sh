"""The leaning mean: the number that makes a lopsided square smallest."""
import numpy as np


def expectile(x, shares, tau):
    """The tau-expectile of values x with the given shares.

    It is a weighted mean: weight tau above it, 1 - tau below it. We start at
    the plain mean and repeat until the split into above and below is settled."""
    x, shares = np.asarray(x, float), np.asarray(shares, float)
    m = (shares * x).sum() / shares.sum()
    for _ in range(1000):
        w = shares * np.where(x > m, tau, 1 - tau)
        new = (w * x).sum() / w.sum()
        if abs(new - m) < 1e-14 * max(1, abs(m)):
            break
        m = new
    return new


def quantile(x, shares, tau):
    """The smallest value that has at least the share tau at or below it."""
    order = np.argsort(x)
    running = np.cumsum(np.asarray(shares, float)[order]) / np.sum(shares)
    return np.asarray(x)[order][np.searchsorted(running, tau - 1e-12)]


def lopsided_square(m, x, shares, tau):
    d = np.asarray(x, float) - m
    return (shares * np.where(d > 0, tau, 1 - tau) * d ** 2).sum()


if __name__ == "__main__":
    shares = np.ones(3) / 3
    levels = (0.2, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99)
    print("values 0, 1, 5     " + "".join(f"{t:7}" for t in levels))
    print("expectile          " + "".join(f"{expectile([0, 1, 5], shares, t):7.3f}" for t in levels))
    print("quantile           " + "".join(f"{quantile([0, 1, 5], shares, t):7}" for t in levels))
    print("5 replaced by 50, level 0.8: expectile "
          f"{expectile([0, 1, 50], shares, 0.8):.1f}; the median is still {quantile([0, 1, 50], shares, 0.5)}")
