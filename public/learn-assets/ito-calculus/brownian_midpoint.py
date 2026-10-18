"""Fill in Brownian motion halfway through an interval when both endpoints are known.

The symmetric (Stratonovich) sum uses the average of the two endpoint values. That
average is a number we can compute from the endpoints; the Brownian value at the
middle of the interval is a random variable that the endpoints do not determine.
Standard library only.
"""
import math


def conditional_midpoint(left, right, h, z):
    """Brownian value at the temporal midpoint of an interval of length h.

    Given W(t) = left and W(t + h) = right, the midpoint value is normal with mean
    (left + right) / 2 and variance h / 4. The standard normal draw z selects one value.
    """
    mean = (left + right) / 2
    sd = math.sqrt(h) / 2
    return mean + sd * z


def split_increment(dw, h, z):
    """Split one increment dw over h into two half-step increments that sum back to dw."""
    sd = math.sqrt(h) / 2
    return dw / 2 + sd * z, dw / 2 - sd * z


def main():
    left, right, h = 0.0, 0.5, 0.25
    dw = right - left
    print(f"endpoint average (symmetric tag): {(left + right) / 2:.4f}")
    print(f"conditional midpoint mean {(left + right) / 2:.4f}, variance {h / 4:.4f}")
    for z in (1.0, 0.0, -1.0):
        middle = conditional_midpoint(left, right, h, z)
        first, second = split_increment(dw, h, z)
        print(f"z={z:+.1f}: midpoint {middle:.4f}, half-step increments "
              f"{first:.4f} and {second:.4f}, sum {first + second:.4f}")


if __name__ == "__main__":
    main()
