import warnings
import numpy as np
from fractions import Fraction as F
from scipy.linalg import LinAlgWarning, lu_factor, lu_solve


def refine_two_channel(exponent, corrections=2):
    if (
        type(exponent) is not int
        or not 8 <= exponent <= 30
        or type(corrections) is not int
        or not 0 <= corrections <= 5
    ):
        raise ValueError("Use exponent 8..30 and 0..5 corrections")
    epsilon = 2.0**-exponent
    a = np.array([[1.0, 1.0], [1.0, 1.0 + epsilon]], dtype=np.float64)
    b = a @ np.array([1 / 3, 2 / 3], dtype=np.float64)
    second = (F(b[1]) - F(b[0])) / F(epsilon)
    exact = [F(b[0]) - second, second]
    with warnings.catch_warnings():
        warnings.simplefilter("error", LinAlgWarning)
        factor = lu_factor(a.astype(np.float32))
    x = lu_solve(factor, b.astype(np.float32)).astype(np.float64)
    states = []
    for step in range(corrections + 1):
        if not np.all(np.isfinite(x)):
            raise ValueError("Nonfinite iterate")
        error = max(abs(F(xi) - truth) for xi, truth in zip(x, exact))
        residual = b - a @ x
        states.append((step, x.copy(), error, residual.copy()))
        if step < corrections:
            correction = lu_solve(factor, residual.astype(np.float32))
            assert correction.dtype == np.float32 and factor[0].dtype == np.float32
            x += correction
    return exact, states


for exponent in [12, 20, 24]:
    print("separation exponent:", exponent)
    try:
        exact, states = refine_two_channel(exponent)
        print("exact stored-input x:", str(exact[0]), str(exact[1]))
        for step, x, error, residual in states:
            print(
                f"  step {step}: ({x[0]:.12f}, {x[1]:.12f}); exact error={float(error):.5e}"
            )
    except LinAlgWarning:
        print("rejected: the float32 factor is singular; do not continue refinement")
