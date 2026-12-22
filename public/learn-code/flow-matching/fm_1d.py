"""The two-bump data of the DDPM lesson, the straight-line path from noise to data,
and its exact velocity field.

Data: 35% of the values near -1 (sd 0.12) and 65% near 0.8 (sd 0.2).
Noise: z ~ N(0, 1).

Time runs from t = 0 (noise) to t = 1 (data), the convention of flow matching
(Lipman et al.) and rectified flow (Liu et al.). This is the OPPOSITE of the DDPM
and score-based lessons, where t = 0 is the data.

One pair (z, x) gives the path   x_t = (1 - t) z + t x,   with constant velocity x - z.
The marginal velocity at a point is the average of x - z over all pairs whose path
passes through that point at time t:   u_t(x_t) = E[x - z | x_t].
Because the data are a mixture of normals and z is normal, (x - z, x_t) is jointly
normal within each bump, so that average has a closed form.
"""
from math import erf, sqrt

import numpy as np

WEIGHTS = np.array([0.35, 0.65])
MEANS = np.array([-1.0, 0.8])
SDS = np.array([0.12, 0.2])
DATA_MEAN = float(WEIGHTS @ MEANS)


def draw(n, rng):
    """n data points x."""
    k = rng.choice(2, size=n, p=WEIGHTS)
    return MEANS[k] + SDS[k] * rng.standard_normal(n)


def normal(x, mean, var):
    return np.exp(-(x - mean) ** 2 / (2 * var)) / np.sqrt(2 * np.pi * var)


def path_parts(t):
    """Within bump k, x_t ~ N(t m_k, v_k) and Cov(x - z, x_t) = c_k: returns (means, v, c)."""
    v = (1 - t) ** 2 + t ** 2 * SDS ** 2
    c = t * SDS ** 2 - (1 - t)
    return t * MEANS, v, c


def responsibilities(x, t):
    """P(bump k | x_t) for every position x_t in the array x: shape (len(x), 2)."""
    m, v, _ = path_parts(t)
    p = WEIGHTS * normal(np.asarray(x, dtype=float)[..., None], m, v)
    return p / p.sum(-1, keepdims=True)


def density(x, t):
    """The density p_t of x_t."""
    m, v, _ = path_parts(t)
    return (WEIGHTS * normal(np.asarray(x, dtype=float)[..., None], m, v)).sum(-1)


def velocity(x, t):
    """The exact marginal velocity u_t(x_t) = E[x_data - z | x_t] at every position x_t in the array x."""
    x = np.asarray(x, dtype=float)
    m, v, c = path_parts(t)
    within = MEANS + c / v * (x[..., None] - m)
    return (responsibilities(x, t) * within).sum(-1)


def pair_velocities(x, t):
    """The velocities x_data - z of the pairs that pass through x at time t:
    a mixture of normals with weights r, means mu and variances s2 (one per bump)."""
    m, v, c = path_parts(t)
    r = responsibilities(np.array([x]), t)[0]
    mu = MEANS + c / v * (x - m)
    s2 = SDS ** 2 + 1 - c ** 2 / v
    return r, mu, s2


def score(x, t):
    """d/dx log p_t(x), the score of the points on the path at time t (t < 1)."""
    x = np.asarray(x, dtype=float)
    m, v, _ = path_parts(t)
    return (responsibilities(x, t) * (m - x[..., None]) / v).sum(-1)


def euler(field, z, n):
    """n equal Euler steps of dx_t/dt = field(x_t, t) from t = 0 to t = 1."""
    x = np.array(z, dtype=float)
    h = 1.0 / n
    for i in range(n):
        x = x + h * field(x, i * h)
    return x


def data_cdf(x):
    """P(x_data <= x)."""
    z = (np.asarray(x, dtype=float)[..., None] - MEANS) / (np.sqrt(2) * SDS)
    return (WEIGHTS * 0.5 * (1 + np.vectorize(erf)(z))).sum(-1)


def normal_cdf(z):
    return 0.5 * (1 + np.vectorize(erf)(np.asarray(z, dtype=float) / sqrt(2)))


def data_quantile(u):
    """The data value with a share u of the data below it (bisection)."""
    u = np.asarray(u, dtype=float)
    lo, hi = np.full_like(u, -4.0), np.full_like(u, 4.0)
    for _ in range(60):
        mid = (lo + hi) / 2
        below = data_cdf(mid) < u
        lo, hi = np.where(below, mid, lo), np.where(below, hi, mid)
    return (lo + hi) / 2


def rectified_map(z):
    """Where the exact flow sends z. A flow on a line keeps order, so it is the quantile map."""
    return data_quantile(normal_cdf(z))


def share_below_zero(x):
    return float((np.asarray(x) < 0).mean())


def w1_to_data(x, grid=np.linspace(-4, 4, 16001)):
    """Wasserstein-1 distance between samples and the exact data distribution:
    the area between their two cumulative distribution functions."""
    x = np.sort(np.asarray(x))
    empirical = np.searchsorted(x, grid, side='right') / len(x)
    return float(np.trapezoid(np.abs(empirical - data_cdf(grid)), grid))
