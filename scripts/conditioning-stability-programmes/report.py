from fractions import Fraction as F
import numpy as np
from scipy.linalg import lu_factor, lu_solve

epsilon = 2.0**-16
a = np.array([[1.0, 1.0], [1.0, 1.0 + epsilon]], dtype=np.float64)
b = a @ np.array([1 / 3, 2 / 3])
second = (F(b[1]) - F(b[0])) / F(epsilon)
center = [F(b[0]) - second, second]
factor = lu_factor(a.astype(np.float32))
x = lu_solve(factor, b.astype(np.float32)).astype(np.float64)
print("stored central RHS:", b.tolist())
print("initial float32 solve:", x.tolist())
for _ in range(2):
    residual = b - a @ x
    x += lu_solve(factor, residual.astype(np.float32))
arithmetic_error = max(abs(F(value) - target) for value, target in zip(x, center))
print("exact central solution:", str(center[0]), str(center[1]))
print("repaired exact forward infinity error:", arithmetic_error)
budget = F(1, 10000)
for uncertainty in [F(1, 2**24), F(1, 2**30)]:
    radius = uncertainty / F(epsilon)
    combined = radius + arithmetic_error
    print(
        f"reading bound={uncertainty}; amount radius={radius}; total bound={combined}"
    )
    print("certifies absolute amount budget 1/10000:", combined <= budget)
print(
    "This is a worst-case guarantee over the declared reading interval, not the unknown actual error."
)
