"""Affine coupling layers (RealNVP) with NumPy alone: forward, inverse, log-determinant.

The map runs from data to noise, x -> z. In each layer one part of the numbers passes through
unchanged; it decides, through functions s and t, how the other part is scaled and shifted.
s and t are never inverted, so they can be any functions at all.
"""
import math

import numpy as np


def coupling_forward(x, keep, s_and_t):
    """keep: boolean mask of the numbers that pass through. Returns z and log|det dz/dx|."""
    s, t = s_and_t(np.where(keep, x, 0.0))
    s, t = np.where(keep, 0.0, s), np.where(keep, 0.0, t)
    return x * np.exp(s) + t, s.sum()


def coupling_inverse(z, keep, s_and_t):
    s, t = s_and_t(np.where(keep, z, 0.0))                          # the same s and t: their input did not change
    s, t = np.where(keep, 0.0, s), np.where(keep, 0.0, t)
    return (z - t) * np.exp(-s)


def jacobian(f, x, eps=1e-6):
    cols = [(f(x + eps * e) - f(x - eps * e)) / (2 * eps) for e in np.eye(len(x))]
    return np.stack(cols, axis=1)


np.set_printoptions(precision=4, suppress=True, floatmode="fixed")

print("1. two numbers, by hand: x1 passes through, s = 0.8 x1, t = 1 - x1^2")
hand = lambda x: (np.array([0.0, 0.8 * x[0]]), np.array([0.0, 1 - x[0] ** 2]))
keep = np.array([True, False])
x = np.array([0.5, -1.2])
z, logdet = coupling_forward(x, keep, hand)
print(f"   s = {0.8 * 0.5:.2f}, t = {1 - 0.25:.2f}, z = {z}, log|det| = {logdet:.4f}")
J = jacobian(lambda v: coupling_forward(v, keep, hand)[0], x)
print(f"   numerical Jacobian:\n{J}")
print(f"   its determinant {np.linalg.det(J):.4f} = exp(0.4) = {math.exp(0.4):.4f}")
print(f"   inverse of z: {coupling_inverse(z, keep, hand)}")

print("\n2. six numbers: s and t come from a small random network, and a second layer swaps the roles")
rng = np.random.default_rng(3)


def random_network(D, hidden=16):
    W1, W2 = rng.normal(size=(hidden, D)), 0.4 * rng.normal(size=(2 * D, hidden))
    return lambda x: np.split(np.tanh(W2 @ np.tanh(W1 @ x)), 2)


D = 6
first = np.arange(D) < D // 2
layers = [(first, random_network(D)), (~first, random_network(D))]


def flow(x):
    total = 0.0
    for keep, net in layers:
        x, logdet = coupling_forward(x, keep, net)
        total += logdet
    return x, total


def flow_inverse(z):
    for keep, net in reversed(layers):
        z = coupling_inverse(z, keep, net)
    return z


x = rng.normal(size=D)
print("   Jacobian of layer 1 (rows: outputs, columns: inputs):")
print(jacobian(lambda v: coupling_forward(v, *layers[0])[0], x))
z, logdet = flow(x)
full = jacobian(lambda v: flow(v)[0], x)
print(f"   two layers: sum of the s values {logdet:.6f}, log|det| of the full numerical Jacobian {np.linalg.slogdet(full)[1]:.6f}")
print(f"   largest inversion error {np.abs(flow_inverse(z) - x).max():.1e}")
print(f"   entries of the two-layer Jacobian that are zero: {(np.abs(full) < 1e-9).sum()} of {D * D}")

print("\n3. what a determinant would cost: about (2/3) D^3 multiply-adds and subtractions by elimination,")
print("   against adding up D/2 numbers for a coupling layer")
for D, name in ((2, "a point in the plane"), (64, "an 8 x 8 digit"), (3072, "a 32 x 32 colour image"), (196608, "a 256 x 256 colour image")):
    print(f"   D = {D:7,d}  {name:26s} {2 / 3 * D ** 3:12.3g}   against {D // 2:,d}")
