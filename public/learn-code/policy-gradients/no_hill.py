"""Two gates in a row: is the update without gamma^t the slope of anything?

Pass gate 1 with chance s(theta1) and then gate 2 with chance s(theta2); passing
both pays 1, so J = gamma s(theta1) s(theta2). Walk once around the square with
corners (-1, -1) and (1, 1) and add up update x step. For the slope of a hill the
sum is 0: you are back at the height where you started.
"""
import numpy as np


def s(x):
    return 1 / (1 + np.exp(-x))


def update(theta1, theta2, gamma, outer):
    push1 = gamma * s(theta1) * (1 - s(theta1)) * s(theta2)                    # t = 0
    push2 = s(theta1) * s(theta2) * (1 - s(theta2)) * (gamma if outer else 1)  # t = 1
    return push1, push2


def round_trip(gamma, outer, n=4000):
    """Midpoint sums along the four sides: east, north, west, south."""
    x, h = (np.arange(n) + 0.5) / n * 2 - 1, 2 / n
    east = update(x, -1.0, gamma, outer)[0].sum() * h
    north = update(1.0, x, gamma, outer)[1].sum() * h
    west = -update(x, 1.0, gamma, outer)[0].sum() * h
    south = -update(-1.0, x, gamma, outer)[1].sum() * h
    return np.array([east, north, west, south])


if __name__ == "__main__":
    print("gamma   way            east   north    west   south    sum")
    for gamma in (0.5, 0.9, 1.0):
        for name, outer in (("with gamma^t", True), ("without", False)):
            legs = round_trip(gamma, outer)
            total = legs.sum() if abs(legs.sum()) > 1e-9 else 0.0
            print(f"{gamma:5.2f}   {name:12s} " + " ".join(f"{leg:+7.3f}" for leg in legs)
                  + f"  {total:+.3f}")
