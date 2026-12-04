"""Recompute every number the revised Gaussian-process lesson states (run with python -B)."""
import math
import numpy as np

def rbf(a, b, ell=1.0):
    a, b = np.asarray(a, float), np.asarray(b, float)
    return np.exp(-0.5 * ((a[:, None] - b[None, :]) / ell) ** 2)

x, y, noise = np.array([0.0, 2.0]), np.array([1.0, -1.0]), 0.25
def posterior(targets, ell=1.0):
    C = rbf(x, x, ell) + noise * np.eye(2)
    K = rbf(x, targets, ell)
    mean = K.T @ np.linalg.solve(C, y)
    cov = rbf(targets, targets, ell) - K.T @ np.linalg.solve(C, K)
    return mean, cov

# Section 2: one reading (unit variances, noise 0.25, y0 = 2, rho = 0.5)
print('slice', 0.5 * 2 / 1.25, 1 - 0.25 / 1.25)
# Section 3: C, midpoint row, posterior at 0, 1, 2, 4
C = rbf(x, x) + noise * np.eye(2)
print('C', np.round(C, 6).tolist())
print('K*X midpoint', np.round(rbf([1.0], x), 6).tolist())
print('alpha = C^-1 r', np.round(np.linalg.solve(C, y), 6).tolist())
m, S = posterior(np.array([0.0, 1.0, 2.0, 4.0]))
print('mean', np.round(m, 6).tolist(), 'var', np.round(np.diag(S), 6).tolist())
V = np.linalg.solve(np.linalg.cholesky(C), rbf(x, [1.0]))
print('midpoint V^T V', round(float((V.T @ V)[0, 0]), 6))
# Section 5: log marginal likelihood decomposition over ell
def lml(ell):
    C = rbf(x, x, ell) + noise * np.eye(2)
    fit = -0.5 * y @ np.linalg.solve(C, y)
    complexity = -0.5 * np.log(np.linalg.det(C))
    return fit, complexity, fit + complexity - np.log(2 * np.pi)
for ell in (0.1, 0.3, 1.0, 3.0, 4.0):
    print('lml', ell, [round(float(v), 6) for v in lml(ell)])
grid = np.linspace(0.1, 4, 391)
vals = np.array([lml(g)[2] for g in grid])
print('lml max on grid', round(float(grid[vals.argmax()]), 3), round(float(vals.max()), 6), 'limit', round(-0.8 - 0.5 * math.log(1.5625) - math.log(2 * math.pi), 6))
# Section 6 practice A (revised)
mean_a = 1.2 * 6 / 5; var_a = 2 - 1.2 ** 2 / 5
print('A', mean_a, var_a, var_a + 0.5, 'exact', 1.2 * 6 / 4, 2 - 1.2 ** 2 / 4)
# Locally periodic, period 1 year, decay length 3 years
for d in (3, 6, 9):
    print('locper', d, round(math.exp(-2 * math.sin(math.pi * d) ** 2) * math.exp(-d * d / 18), 4))
# Probe gains
Sfull = posterior(np.array([1.0, 1.0, 4.0]))[1]
for idx, z in ((1, 1.0), (2, 4.0)):
    print('probe', z, round(float(Sfull[0, idx] ** 2 / (Sfull[idx, idx] + noise)), 6), 'cov', round(float(Sfull[0, idx]), 6), 'own', round(float(Sfull[idx, idx]), 6))
# EI
Phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2))); phi = lambda z: math.exp(-z * z / 2) / math.sqrt(2 * math.pi)
ei = lambda b, mu, s: (b - mu) * Phi((b - mu) / s) + s * phi((b - mu) / s)
print('EI', round(ei(1, 0.8, 0.1), 6), round(ei(1, 1, 0.5), 6), 'transfer', round(ei(1, 1.2, 0.1), 6), round(ei(1, 1, 0.2), 6))
print('P(improve)', round(Phi(2), 6), round(Phi(0), 6))
sig = lambda v: 1 / (1 + math.exp(-v))
print('sigmoid', round(sig(-1), 4), round(sig(3), 4), round((sig(-1) + sig(3)) / 2, 4), round(sig(1), 4))
# Inducing residual
tr = sum(1 - math.exp(-v * v) for v in (-1, 0, 1)); print('trace', round(tr, 6), round(tr / 0.5, 6))

# Closure round 2: shape of the reduction curve Delta(z) for target 1
def post_cov(a, b):
    return rbf(a, b) - rbf(a, x) @ np.linalg.solve(C, rbf(x, b))
def delta(z):
    c = post_cov([1.0], [z])[0, 0]; v = post_cov([z], [z])[0, 0]
    return c * c / (v + noise), c
def root(lo, hi):
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if np.sign(delta(lo)[1]) == np.sign(delta(mid)[1]) else (lo, mid)
    return (lo + hi) / 2
print('delta zeros', round(root(-1, 0.5), 4), round(root(1.5, 3), 4))
for z in (-1, 0, 2, 3, 4):
    print('delta', z, round(delta(z)[0], 6), 'cov', round(delta(z)[1], 6))
zz = np.linspace(-1, -0.25, 7501); vals = [delta(t)[0] for t in zz]; i = int(np.argmax(vals))
print('outer bump', round(float(zz[i]), 3), round(vals[i], 6))
