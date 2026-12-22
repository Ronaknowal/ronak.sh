"""The change-of-variables formula, checked three ways: on one interval, in the plane with a
matrix, and on a curved map in the plane whose stretch differs from point to point.

z is the simple (base) variable, x = g(z) the data, f = the inverse of g.
    p_x(x) = p_z(f(x)) * |det df/dx|(x) = p_z(z) / |det dg/dz|(z)
"""
import math

import numpy as np

normal = lambda z: math.exp(-0.5 * z * z) / math.sqrt(2 * math.pi)
normal_cdf = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
rng = np.random.default_rng(0)

print("1. one dimension: x = g(z) = exp(z), z ~ N(0, 1)")
a, b = 0.6, 0.8
mass = normal_cdf(b) - normal_cdf(a)
print(f"   interval of z  [{a}, {b}]        width {b - a:.4f}  mass {mass:.4f}  average density {mass / (b - a):.4f}")
A, B = math.exp(a), math.exp(b)
print(f"   its image in x [{A:.4f}, {B:.4f}]  width {B - A:.4f}  mass {mass:.4f}  average density {mass / (B - A):.4f}")
x = 2.0
z = math.log(x)                                                     # f(x)
print(f"   formula at x = 2: z = {z:.4f}, p_z(z) = {normal(z):.4f}, slope dx/dz = {x:.1f}, p_x(2) = {normal(z) / x:.4f}")
draws = np.exp(rng.standard_normal(2_000_000))
print(f"   2,000,000 draws: share in [1.95, 2.05] / 0.10 = {np.mean((draws > 1.95) & (draws < 2.05)) / 0.10:.4f}")

print("\n2. two dimensions: x = A z, z ~ N(0, I)")
A = np.array([[1.5, 0.5], [0.5, 1.0]])
corners = A @ np.array([[0, 1, 1, 0], [0, 0, 1, 1]])                # images of the unit square's corners
u, v = corners[:, 1], corners[:, 3]
print(f"   unit square -> parallelogram with sides {u} and {v}")
print(f"   its area = |{u[0]} * {v[1]} - {v[0]} * {u[1]}| = {abs(u[0] * v[1] - v[0] * u[1]):.4f} = |det A| = {abs(np.linalg.det(A)):.4f}")
x = np.array([2.0, 1.0])
z = np.linalg.solve(A, x)
pz = math.exp(-0.5 * z @ z) / (2 * math.pi)
print(f"   at x = (2, 1): z = ({z[0]:.2f}, {z[1]:.2f}), p_z(z) = {pz:.5f}, p_x(x) = {pz / abs(np.linalg.det(A)):.5f}")
S = A @ A.T                                                         # x is normal with covariance A A^T: an independent check
print(f"   the normal density with covariance A A^T at x: {math.exp(-0.5 * x @ np.linalg.solve(S, x)) / (2 * math.pi * math.sqrt(np.linalg.det(S))):.5f}")

print("\n3. a chain of two curved maps: log-determinants add")


def step(w, swap):
    """One coordinate is scaled and shifted by functions of the other. Returns the image and log|det|."""
    a, b = (w[..., 1], w[..., 0]) if swap else (w[..., 0], w[..., 1])
    s, t = 0.6 * np.sin(1.5 * a), 0.7 * a * a - 0.5
    b = b * np.exp(s) + t
    return (np.stack([b, a], -1) if swap else np.stack([a, b], -1)), s


z = np.array([0.7, -0.4])
h, l1 = step(z, False)
x, l2 = step(h, True)
print(f"   z = (0.7, -0.4) -> h = ({h[0]:.4f}, {h[1]:.4f}) -> x = ({x[0]:.4f}, {x[1]:.4f})")
print(f"   log|det| of the steps: {l1:.4f} + {l2:.4f} = {l1 + l2:.4f}")
eps, J = 1e-6, np.zeros((2, 2))
for j in range(2):                                                  # the Jacobian of the whole chain, numerically
    d = np.eye(2)[j] * eps
    J[:, j] = (step(step(z + d, False)[0], True)[0] - step(step(z - d, False)[0], True)[0]) / (2 * eps)
print(f"   log|det| of the whole chain's numerical Jacobian: {math.log(abs(np.linalg.det(J))):.4f}")
log_px = -0.5 * z @ z - math.log(2 * math.pi) - l1 - l2
print(f"   p_x(x) = {math.exp(log_px):.4f}")
w = rng.standard_normal((4_000_000, 2))
w = step(step(w, False)[0], True)[0]
r = 0.05
print(f"   4,000,000 draws: share within {r} of x / disc area = {np.mean(((w - x) ** 2).sum(-1) < r * r) / (math.pi * r * r):.4f}")
