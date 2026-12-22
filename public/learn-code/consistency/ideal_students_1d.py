"""The students a perfect optimiser would reach, without any network or training noise.

A distillation student that meets its loss exactly agrees, level by level, with its target one
teacher step down, so it equals the teacher's sampler run down the whole grid. A training
student that meets its loss exactly outputs, at each noisy input, the average of its target over
every data point and noise draw that could have produced that input. Both can be computed level
by level on the two bumps: the second needs the posterior of x_0 given the noisy input, which is
a mixture of two normals, and a Gauss-Hermite average over it.
"""
import numpy as np
from scipy.special import ndtri

import two_bumps as tb

nodes, weights = np.polynomial.hermite_e.hermegauss(60)  # for averages over a standard normal
weights = weights / weights.sum()


def posterior(x, s):
    """Weights, means and standard deviations of p(x_0 | x_s = x), per bump, for an array x."""
    var = tb.SDS**2 + s**2
    logw = np.log(tb.WEIGHTS) - 0.5 * np.log(var) - 0.5 * (x[:, None] - tb.MEANS) ** 2 / var
    w = np.exp(logw - logw.max(1, keepdims=True))
    w /= w.sum(1, keepdims=True)
    mean = tb.MEANS + tb.SDS**2 / var * (x[:, None] - tb.MEANS)
    sd = tb.SDS * s / np.sqrt(var)
    return w, mean, sd


def ideal_ct(sigmas):
    """The exact minimiser of the training loss, returned as a function at the top level."""
    f = lambda x: x  # boundary condition at sigma_min
    for s, s_next in zip(sigmas[:-1], sigmas[1:]):
        grid = np.linspace(-12 * np.sqrt(1 + s_next**2), 12 * np.sqrt(1 + s_next**2), 4001)
        w, mean, sd = posterior(grid, s_next)
        r = s / s_next  # the target's input is x_0 + s z = r x + (1 - r) x_0
        x0 = mean[:, :, None] + sd[None, :, None] * nodes  # grid point, bump, quadrature node
        target = f(r * grid[:, None, None] + (1 - r) * x0)
        values = (w * (target * weights).sum(2)).sum(1)
        f = (lambda g, v: (lambda x: np.interp(x, g, v)))(grid, values)
    return f


def ideal_cd(sigmas, step):
    """The exact minimiser of the distillation loss: the teacher's sampler down the whole grid."""
    def f(x):
        for s, s_next in zip(sigmas[::-1][:-1], sigmas[::-1][1:]):
            x = step(x, s, s_next)
        return x
    return f


n = 4000
x_T = tb.SIGMA_MAX * ndtri((np.arange(n) + 0.5) / n)
exact = tb.exact_map(x_T, tb.SIGMA_MAX)
print("one-step error at sigma_max of a student that meets its loss exactly (no network, no training)")
print("  N   CD, Euler teacher   CD, Heun teacher   CT, no teacher")
for N in (6, 18, 60):
    sig = tb.karras_sigmas(N)
    errs = [np.abs(ideal_cd(sig, tb.euler_step)(x_T) - exact).mean(), np.abs(ideal_cd(sig, tb.heun_step)(x_T) - exact).mean(),
            np.abs(ideal_ct(sig)(x_T) - exact).mean()]
    print(f"{N:3d}   {errs[0]:17.4f}   {errs[1]:16.4f}   {errs[2]:14.4f}")
