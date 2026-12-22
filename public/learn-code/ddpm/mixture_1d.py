"""The one-dimensional data of the lesson and everything that can be computed
about it exactly: two bumps, 35% of the data near -1 and 65% near 0.8.

Because the data are a mixture of normals, every noisy version of them is a
mixture of normals too, so densities, the best possible noise prediction and
the true reverse step have closed forms.
"""
import numpy as np

WEIGHTS = np.array([0.35, 0.65])
MEANS = np.array([-1.0, 0.8])
SDS = np.array([0.12, 0.2])


def draw(n, rng):
    """n data points x_0."""
    k = rng.choice(2, size=n, p=WEIGHTS)
    return MEANS[k] + SDS[k] * rng.standard_normal(n)


def noisy_parts(alpha_bar):
    """q(x_t) = sum_k w_k N(sqrt(ab) m_k, ab s_k^2 + 1 - ab)."""
    return np.sqrt(alpha_bar) * MEANS, alpha_bar * SDS**2 + 1 - alpha_bar


def normal(x, mean, var):
    return np.exp(-0.5 * (x - mean) ** 2 / var) / np.sqrt(2 * np.pi * var)


def density(x, alpha_bar=1.0):
    """q(x_t) at the points x (alpha_bar = 1 gives the data density)."""
    m, v = noisy_parts(alpha_bar)
    x = np.asarray(x, dtype=float)[..., None]
    return (WEIGHTS * normal(x, m, v)).sum(-1)


def score(x, alpha_bar):
    """d/dx log q(x_t): each bump pulls towards its centre, weighted by how likely it is to own x."""
    m, v = noisy_parts(alpha_bar)
    x = np.asarray(x, dtype=float)[..., None]
    own = WEIGHTS * normal(x, m, v)
    own = own / own.sum(-1, keepdims=True)
    return (own * (m - x) / v).sum(-1)


def best_eps(x, alpha_bar):
    """E[eps | x_t = x], the noise prediction no network can beat in squared error."""
    return -np.sqrt(1 - alpha_bar) * score(x, alpha_bar)


def true_reverse(x_t, alpha_t, alpha_bar_prev):
    """q(x_{t-1} | x_t) for this data: a mixture of normals with one part per bump.

    Bayes' rule: the step's likelihood N(x_t; sqrt(alpha_t) y, 1 - alpha_t) times
    q(x_{t-1} = y), normalised. Returns (weights, means, variances), each of shape (..., 2).
    """
    a, v = noisy_parts(alpha_bar_prev)
    beta = 1 - alpha_t
    x_t = np.asarray(x_t, dtype=float)[..., None]
    precision = 1 / v + alpha_t / beta
    means = (a / v + np.sqrt(alpha_t) * x_t / beta) / precision
    weights = WEIGHTS * normal(x_t, np.sqrt(alpha_t) * a, alpha_t * v + beta)
    return weights / weights.sum(-1, keepdims=True), means, np.broadcast_to(1 / precision, means.shape)
