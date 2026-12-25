"""Value rescaling: a function that makes large values small, its inverse, and what chance does to it."""
import numpy as np

SLOPE = 0.001


def compress(x):
    return np.sign(x) * (np.sqrt(np.abs(x) + 1) - 1) + SLOPE * x


def expand(y):
    root = np.sqrt(1 + 4 * SLOPE * (np.abs(y) + 1 + SLOPE))
    return np.sign(y) * (((root - 1) / (2 * SLOPE)) ** 2 - 1)


if __name__ == "__main__":
    print("     x   compress(x)   expand(compress(x))")
    for x in (1, 10, 100, 1000, 10000, -100):
        print(f"{x:6d}   {compress(x):11.3f}   {expand(compress(x)):19.3f}")

    print("\na prize with chance p, otherwise 0")
    for p, prize in ((1.0, 100), (0.9, 100), (0.5, 100), (0.1, 1000)):
        learned = p * compress(prize)                 # the network averages compressed numbers
        print(f"p = {p:<4} prize {prize:5d}   mean {p * prize:6.1f}   learned {learned:6.3f}"
              f"   expanded {expand(learned):6.2f}")

    print("\na coin for 10 or 0 at every step, no discount")
    for steps in (1, 5, 20, 100):
        value = 0.0
        for _ in range(steps):
            value = expand(0.5 * compress(10 + value) + 0.5 * compress(value))
        print(f"{steps:4d} steps   mean {5 * steps:5d}   learned and expanded {value:7.2f}")
