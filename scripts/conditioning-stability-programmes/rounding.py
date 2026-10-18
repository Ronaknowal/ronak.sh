import math
import sys
from decimal import Decimal
from fractions import Fraction

if sys.float_info.radix != 2 or sys.float_info.mant_dig != 53:
    raise RuntimeError("This experiment requires binary64 Python floats")
u = 2.0**-53
print("gap above 1:", math.ulp(1.0).hex())
print("unit roundoff:", u.hex())
print("1 + u:", (1.0 + u).hex())
print("1 + 3u:", (1.0 + 3 * u).hex())
intended = "10000000000000001"
stored = float(intended)
print("intended decimal:", Decimal(intended))
print("stored as Decimal:", Decimal.from_float(stored))
print("stored exactly:", Fraction.from_float(stored))
print("smallest normal:", sys.float_info.min.hex())
print("smallest subnormal:", math.ulp(0.0).hex())
