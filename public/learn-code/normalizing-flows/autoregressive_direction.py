"""An autoregressive flow on 64 numbers: one network pass one way, 64 passes the other way.

Number i is shifted and scaled by functions of the numbers before it. A masked network computes
all the shifts and scales at once, but only when every input is already known.
"""
import time

import numpy as np

D, H = 64, 256
rng = np.random.default_rng(0)
order_in = np.arange(1, D + 1)                                      # input i has label i
order_hidden = rng.integers(1, D, H)                                # hidden unit may use inputs with label <= its own
M1 = order_hidden[:, None] >= order_in[None, :]
M2 = order_in[:, None] > order_hidden[None, :]                      # output i uses hidden units with a smaller label
W1 = rng.normal(size=(H, D)) / 8 * M1
W_s = rng.normal(size=(D, H)) / 40 * M2
W_t = rng.normal(size=(D, H)) / 16 * M2
passes = 0


def network(x):
    global passes
    passes += 1
    h = np.tanh(W1 @ x)
    return np.tanh(W_s @ h), W_t @ h


def to_noise(x):
    """The density direction: z_i = x_i exp(s_i(x_1..x_{i-1})) + t_i(x_1..x_{i-1})."""
    s, t = network(x)
    return x * np.exp(s) + t, s.sum()


def to_data(z):
    """The sampling direction: x_1 first, then x_2 which needs x_1, and so on."""
    x = np.zeros(D)
    for i in range(D):
        s, t = network(x)
        x[i] = (z[i] - t[i]) * np.exp(-s[i])
    return x


x = rng.normal(size=D)
z, logdet = to_noise(x)
print(f"x -> z with its log|det| ({logdet:.4f}): {passes} network pass")
passes = 0
back = to_data(z)
print(f"z -> x: {passes} network passes, largest error {np.abs(back - x).max():.1e}")

eps = 1e-6
J = np.stack([(to_noise(x + eps * e)[0] - to_noise(x - eps * e)[0]) / (2 * eps) for e in np.eye(D)], axis=1)
print(f"largest Jacobian entry above the diagonal: {np.abs(np.triu(J, 1)).max():.1e}")
print(f"log|det| of the numerical Jacobian: {np.linalg.slogdet(J)[1]:.4f}")

clock = lambda f, a, n: min((lambda s: (f(a), time.perf_counter() - s)[1])(time.perf_counter()) for _ in range(n))
print(f"time for one image (varies by machine): density {clock(to_noise, x, 200) * 1e6:.0f} microseconds, sampling {clock(to_data, z, 50) * 1e6:.0f} microseconds")
