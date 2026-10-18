"""Design fixtures for the Functional Analysis & RKHS reading-flow revision.

Checks the new values design-r1.md proposes before any lesson text uses them:
min-kernel Mercer modes on [0,1], the energy identity for f(t)=t, the uniform
kernel mean as the integration representer, and the existing fixtures retained.
Run: python -B design-fixtures-r1.py
"""
import sys
from fractions import Fraction

import numpy as np
from scipy import integrate

sys.dont_write_bytecode = True


def min_kernel_mode(j, t):
    """Orthonormal L2[0,1] eigenfunction j>=1 of T f(x)=int_0^1 min(x,t) f(t) dt."""
    return np.sqrt(2.0) * np.sin((j - 0.5) * np.pi * t)


def min_kernel_eigenvalue(j):
    return 1.0 / ((j - 0.5) * np.pi) ** 2


print("1. Mercer modes of min(x,t) under Lebesgue measure on [0,1]")
for j in (1, 2, 3):
    x = 0.37
    applied, _ = integrate.quad(lambda t: min(x, t) * min_kernel_mode(j, t), 0, 1, points=[x])
    expected = min_kernel_eigenvalue(j) * min_kernel_mode(j, x)
    print(f"  j={j}: tau_j={min_kernel_eigenvalue(j):.6f}  T e_j(.37)={applied:.9f}  tau_j e_j(.37)={expected:.9f}")
gram = [[integrate.quad(lambda t: min_kernel_mode(a, t) * min_kernel_mode(b, t), 0, 1)[0] for b in (1, 2, 3)] for a in (1, 2, 3)]
print("  L2 Gram of first three modes:", np.round(gram, 12).tolist())

print("2. Kernel expansion converges to min(x,z)")
for terms in (1, 3, 10, 200):
    approx = sum(min_kernel_eigenvalue(j) * min_kernel_mode(j, 0.3) * min_kernel_mode(j, 0.8) for j in range(1, terms + 1))
    print(f"  {terms:4d} terms at (.3,.8): {approx:.6f}  (exact .3)")

print("3. f(t)=t: L2 coefficients and RKHS energy sum a_j^2/tau_j -> int f'^2 = 1")
coeff = [integrate.quad(lambda t: t * min_kernel_mode(j, t), 0, 1)[0] for j in range(1, 4)]
closed = [np.sqrt(2.0) * (-1) ** (j + 1) / ((j - 0.5) * np.pi) ** 2 for j in range(1, 2001)]
print("  a_1..a_3 numeric:", np.round(coeff[:3], 6).tolist(), " closed form:", np.round(closed[:3], 6).tolist())
for terms in (1, 3, 10, 2000):
    l2 = sum(c ** 2 for c in closed[:terms])
    energy = sum(c ** 2 / min_kernel_eigenvalue(j) for j, c in enumerate(closed[:terms], start=1))
    print(f"  {terms:4d} terms: L2 sum {l2:.6f} (exact 1/3)  energy sum {energy:.6f} (exact 1)")

print("4. Uniform kernel mean equals the integration representer m(t)=t-t^2/2")
for t in (0.25, 0.5, 2 / 3, 1.0):
    mean, _ = integrate.quad(lambda x: min(x, t), 0, 1, points=[t])
    print(f"  t={t:.4f}: E_U min(X,t)={mean:.9f}  t-t^2/2={t - t * t / 2:.9f}")
print("  ||m||^2 exact:", Fraction(1, 3), " numeric int (1-t)^2:", round(integrate.quad(lambda t: (1 - t) ** 2, 0, 1)[0], 12))

print("4b. Gram matrix to operator: eigenvalues of K/n on midpoints (i-1/2)/n")
for n in (10, 50, 200):
    grid = (np.arange(1, n + 1) - 0.5) / n
    top = np.sort(np.linalg.eigvalsh(np.minimum.outer(grid, grid) / n))[::-1][:3]
    print(f"  n={n:3d}:", np.round(top, 6).tolist())
print("  tau_1..3:", [round(min_kernel_eigenvalue(j), 6) for j in (1, 2, 3)])

print("4d. Gram eigenvectors trace the sine modes (n=50; vector scaled by sqrt(n), sign matched)")
n = 50
grid = (np.arange(1, n + 1) - 0.5) / n
values, vectors = np.linalg.eigh(np.minimum.outer(grid, grid) / n)
order = np.argsort(values)[::-1]
for rank, j in enumerate((1, 2, 3)):
    v = vectors[:, order[rank]] * np.sqrt(n)
    mode = min_kernel_mode(j, grid)
    v = v if v @ mode >= 0 else -v
    print(f"  j={j}: max |sqrt(n) v - e_j| on grid = {np.max(np.abs(v - mode)):.6f}")

print("4e. F02 difference d(t)=t-sin(pi t)/2: sup|d|, int d^2, int d'^2")
d = lambda t: t - np.sin(np.pi * t) / 2
grid = np.linspace(0, 1, 200001)
print("  sup", round(float(np.max(np.abs(d(grid)))), 6),
      " L2^2", round(integrate.quad(lambda t: d(t) ** 2, 0, 1)[0], 6), "closed", round(1 / 3 - 1 / np.pi + 1 / 8, 6),
      " slope energy", round(integrate.quad(lambda t: (1 - np.pi / 2 * np.cos(np.pi * t)) ** 2, 0, 1)[0], 6), "closed", round(1 + np.pi ** 2 / 8, 6))

print("4c. Poincare constant for the anchored space: int f^2 <= tau_1 int f'^2, tau_1 = 4/pi^2 =", round(4 / np.pi ** 2, 6))

print("5. Retained fixtures")
print("  spike L2^2 2*eta/3 at eta=1/8:", Fraction(2, 3) * Fraction(1, 8), " energy 2/eta:", Fraction(2) / Fraction(1, 8))
c = np.array([1.0, -1.0, 1.0])
K = np.array([[1, .9, 0], [.9, 1, .9], [0, .9, 1]])
print("  invalid Gram c^T K c:", round(float(c @ K @ c), 12), " eigenvalues:", np.round(np.linalg.eigvalsh(K), 6).tolist())
print("  quadrature x=.5: weight", 1 - .5 / 2, " squared bound", Fraction(1, 3) - Fraction(1, 2) * Fraction(3, 4) ** 2)
print("  quadrature x=2/3: squared bound", Fraction(1, 3) - Fraction(2, 3) * Fraction(2, 3) ** 2)
