"""How wrong is an old memory, and what does a lead-in repair? Exact, for a linear memory.

h_t = carry * h_{t-1} + w * o_t, with independent standard normal observations o_t.
The errors are normal, so their mean size is sqrt(2 / pi) times their spread.
"""
import numpy as np


def variance(carry, w):
    return w * w / (1 - carry * carry)


def mean_error(start, old, new, lead):
    """Mean error of the memory at the first trained step, in units of the true memory's spread."""
    (c0, w0), (c1, w1) = old, new
    if start == "zero":
        gap = variance(c1, w1)                                   # the whole memory is missing
    else:
        gap = variance(c0, w0) + variance(c1, w1) - 2 * w0 * w1 / (1 - c0 * c1)
    return np.sqrt(2 / np.pi) * c1 ** lead * np.sqrt(max(gap, 0) / variance(c1, w1))


if __name__ == "__main__":
    leads = (0, 5, 10, 20, 40)
    print("lead-in steps" + " " * 27 + "".join(f"{l:7d}" for l in leads))
    for name, old, new in [
        ("small change, carry 0.95 to 0.96", (0.95, 1.0), (0.96, 1.1)),
        ("the code changed sign, carry 0.95", (0.95, 1.0), (0.95, -1.0)),
        ("long memory, carry 0.99 to 0.992", (0.99, 1.0), (0.992, 1.1)),
        ("nothing changed, carry 0.95", (0.95, 1.0), (0.95, 1.0)),
    ]:
        for start in ("zero", "stored"):
            print(f"{name:33s} {start:6s}" + "".join(f"{mean_error(start, old, new, l):7.2f}" for l in leads))
