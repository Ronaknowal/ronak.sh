from decimal import Decimal, localcontext
from fractions import Fraction as F
from math import isqrt, sqrt


def reference_enclosure(exponent, sign=1, bits=160):
    if (
        type(exponent) is not int
        or not 0 <= exponent <= 60
        or type(sign) is not int
        or sign not in (-1, 0, 1)
    ):
        raise ValueError("Use exponent 0..60 and sign -1, 0 or 1")
    if type(bits) is not int or not 100 <= bits <= 300:
        raise ValueError("Use 100..300 reference bits")
    scaled = (2**exponent + sign) * 2 ** (2 * bits - exponent)
    root = isqrt(scaled)
    low = F(root, 2**bits) - 1
    high = F(root + (root * root != scaled), 2**bits) - 1
    return low, high


for sign, exponent in [(1, 26), (1, 54), (-1, 54), (-1, 0), (0, 54)]:
    x = sign * 2.0**-exponent
    one_plus = 1 + x
    root = sqrt(one_plus)
    direct = root - 1
    repaired = x / (root + 1)
    low, high = reference_enclosure(exponent, sign)
    with localcontext() as context:
        context.prec = 100
        reference = (1 + Decimal.from_float(x)).sqrt() - 1
        assert (
            Decimal(low.numerator) / low.denominator
            <= reference
            <= Decimal(high.numerator) / high.denominator
        )
        print(f"x={x:.8e}: direct={direct:.8e}, repaired={repaired:.8e}")
        print(f"  stored 1 + x = {one_plus.hex()}, stored sqrt(1 + x) = {root.hex()}")
        shown = "0" if reference == 0 else f"{reference:.12e}"
        print(f"  Decimal100 reference={shown}; interval width <= 2^-160")
        print("  direct exact within enclosure:", low <= F(direct) <= high)
print(
    "The interval encloses the exact function, not necessarily either rounded result."
)
