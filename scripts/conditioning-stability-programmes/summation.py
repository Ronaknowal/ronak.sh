import math
from fractions import Fraction as F


def sum_methods(values):
    values = [float(value) for value in values]
    if not values or any(not math.isfinite(x) or abs(x) > 1e100 for x in values):
        raise ValueError("Use nonempty finite inputs with magnitude at most 1e100")
    total = correction = kahan = kahan_correction = 0.0
    for value in values:
        updated = total + value
        if not math.isfinite(updated):
            raise ValueError("Nonfinite accumulation")
        correction += (
            ((total - updated) + value)
            if abs(total) >= abs(value)
            else ((value - updated) + total)
        )
        total = updated
        adjusted = value - kahan_correction
        next_kahan = kahan + adjusted
        kahan_correction = (next_kahan - kahan) - adjusted
        kahan = next_kahan

    def balanced(items):
        if len(items) == 1:
            return items[0]
        middle = len(items) // 2
        return balanced(items[:middle]) + balanced(items[middle:])

    results = (
        total,
        balanced(values),
        kahan,
        total + correction,
        math.fsum(values),
        sum(values),
    )
    if not all(map(math.isfinite, results)):
        raise ValueError("Nonfinite result")
    return results


for values in [
    [1e16, 1.0, -1e16],
    [1e16, -1e16, 1.0],
    [2.0**53, 1.0, 1.0, 1.0, 1.0],
    [2.0**53, 1.0, 2.0**-53],
]:
    exact = sum(map(F, values), F(0))
    print("inputs:", values, "exact stored-input sum:", exact)
    print("naive, balanced, Kahan, Neumaier, fsum, built-in sum:", sum_methods(values))
    condition = sum((abs(F(x)) for x in values), F(0)) / abs(exact) if exact else None
    print("componentwise relative condition:", condition)
