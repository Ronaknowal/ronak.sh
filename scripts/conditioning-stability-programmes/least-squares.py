from fractions import Fraction as F
import numpy as np

epsilon = 2.0**-27
a = np.array([[1.0, 1.0], [1.0, 1.0 + epsilon], [1.0, 1.0 - epsilon]])
b = np.array([0.0, -epsilon, epsilon])
exact_gram22 = sum(F(value) ** 2 for value in a[:, 1])
gram = a.T @ a
print("exact Gram(2,2) - 3:", exact_gram22 - 3)
print("rounded Gram:")
print(gram)
try:
    normal_answer = np.linalg.solve(gram, a.T @ b)
    print("normal equations:", normal_answer)
except np.linalg.LinAlgError:
    print("normal equations: singular rounded system")
q, r = np.linalg.qr(a, mode="reduced")
answer = np.linalg.solve(r, q.T @ b)
svd_answer, _, rank, _ = np.linalg.lstsq(a, b, rcond=None)
print("QR:", np.array2string(answer, precision=8))
print("lstsq:", np.array2string(svd_answer, precision=8), "numerical rank:", rank)
print(
    "These are observed values for this example; rank thresholds and BLAS builds matter."
)
