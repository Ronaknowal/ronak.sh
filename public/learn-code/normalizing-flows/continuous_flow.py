"""A flow with no layers: follow dz/dt = f(z) and integrate the trace of its Jacobian.

Checks the accumulated trace against the determinant of the whole solver map, then replaces the
exact trace by random probes (the Hutchinson estimator)."""
import math

import numpy as np

rng = np.random.default_rng(0)


def field(D):
    H = 2 * D
    W, U, b = rng.normal(size=(H, D)) / math.sqrt(D), rng.normal(size=(D, H)) / math.sqrt(H), rng.normal(size=H)
    f = lambda z: U @ np.tanh(W @ z + b)
    slope = lambda z: 1 - np.tanh(W @ z + b) ** 2                   # df/dz = U diag(slope) W
    trace = lambda z: ((U * W.T).sum(0) * slope(z)).sum()
    push = lambda z, e: U @ (slope(z) * (W @ e))                    # (df/dz) e, about the price of one evaluation of f
    return f, trace, push


def solve(f, rate, z, steps):
    """Fourth-order Runge-Kutta for z and the accumulated log-determinant together."""
    h, a = 1 / steps, 0.0
    for _ in range(steps):
        z1 = z
        z2 = z + h / 2 * f(z1)
        z3 = z + h / 2 * f(z2)
        z4 = z + h * f(z3)
        a = a + h / 6 * (rate(z1) + 2 * rate(z2) + 2 * rate(z3) + rate(z4))
        z = z + h / 6 * (f(z1) + 2 * f(z2) + 2 * f(z3) + f(z4))
    return z, a


D, STEPS = 64, 20
f, trace, push = field(D)
x = rng.normal(size=D)
z, exact = solve(f, trace, x, STEPS)
eps = 1e-5
J = np.stack([(solve(f, trace, x + eps * e, STEPS)[0] - solve(f, trace, x - eps * e, STEPS)[0]) / (2 * eps) for e in np.eye(D)], axis=1)
print(f"{D} numbers, {STEPS} Runge-Kutta steps")
print(f"  integral of the trace           {exact:.5f}")
print(f"  log|det| of the whole solver map {np.linalg.slogdet(J)[1]:.5f}")
back, _ = solve(lambda q: -f(q), lambda q: -trace(q), z, STEPS)
print(f"  solving backwards returns x with largest error {np.abs(back - x).max():.1e}")

print("\none random probe per solve instead of the exact trace")
estimates = []
for _ in range(2000):
    e = rng.choice([-1.0, 1.0], D)                                  # one probe, kept for the whole solve
    estimates.append(solve(f, lambda q: e @ push(q, e), x, STEPS)[1])
estimates = np.array(estimates)
print(f"  2,000 solves: mean {estimates.mean():.3f} +/- {estimates.std() / math.sqrt(2000):.3f}, spread of a single one {estimates.std():.3f} nats")
print(f"  that spread in bits per number: {estimates.std() / (D * math.log(2)):.3f}")
for k in (4, 16):
    means = estimates[: 2000 // k * k].reshape(-1, k).mean(1)
    print(f"  average of {k:2d} probes: spread {means.std():.3f}")
