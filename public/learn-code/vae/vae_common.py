"""Shared models and data for the VAE programmes.

Three pieces are used across the lesson:

* the traffic model of the generative-modelling lesson: a traffic level z ~ N(0, 1) and a
  commute time x | z ~ N(30 exp(0.3 z), 2^2) minutes. Its marginal density p(x) has no
  formula, but z has one dimension, so a fine grid gives it to many digits;
* a ring of points in the plane, a two-dimensional toy for training a VAE by hand;
* the 1,797 handwritten digits that ship inside scikit-learn, split exactly as in the
  autoencoder lesson (seed 0, 1,257 / 269 / 271 images).

Nothing is downloaded.
"""
import math
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
LOG_2PI = math.log(2.0 * math.pi)

# ---------------------------------------------------------------- the traffic model
A, B, NOISE = 30.0, 0.3, 2.0


def normal_logpdf(x, mean, sd):
    """log N(x; mean, sd^2), elementwise."""
    return -0.5 * LOG_2PI - np.log(sd) - 0.5 * ((x - mean) / sd) ** 2


def log_joint(x, z):
    """log p(x, z) = log p(z) + log p(x | z) for the traffic model."""
    return normal_logpdf(z, 0.0, 1.0) + normal_logpdf(x, A * np.exp(B * z), NOISE)


Z_GRID = np.linspace(-9.0, 9.0, 180_001)
DZ = Z_GRID[1] - Z_GRID[0]


def log_marginal(x):
    """log p(x) by summing p(x, z) over a fine grid of z: possible only because z is 1-D."""
    lj = log_joint(x, Z_GRID)
    top = lj.max()
    return top + math.log(np.exp(lj - top).sum() * DZ)


def posterior_on_grid(x):
    """The exact posterior p(z | x) on the grid, as densities."""
    lj = log_joint(x, Z_GRID)
    return np.exp(lj - log_marginal(x))


def kl_to_posterior(x, m, s):
    """KL( N(m, s^2) || p(z | x) ), by the same grid."""
    logq = normal_logpdf(Z_GRID, m, s)
    logpost = log_joint(x, Z_GRID) - log_marginal(x)
    q = np.exp(logq)
    return float((q * (logq - logpost)).sum() * DZ)


def gaussian_kl_to_standard(m, s):
    """KL( N(m, s^2) || N(0, 1) ) in closed form, per dimension, summed over the last axis."""
    m, s = np.asarray(m, dtype=float), np.asarray(s, dtype=float)
    return 0.5 * np.sum(m ** 2 + s ** 2 - 1.0 - 2.0 * np.log(s), axis=-1)


# ---------------------------------------------------------------- the ring
def make_ring(n, seed):
    """n points near a circle of radius 1.5: random angle, radius jittered by sd 0.1."""
    rng = np.random.default_rng(seed)
    angle = rng.uniform(0.0, 2.0 * math.pi, n)
    radius = 1.5 + 0.1 * rng.standard_normal(n)
    return np.stack([radius * np.cos(angle), radius * np.sin(angle)], axis=1)


# ---------------------------------------------------------------- the digits
def load_digit_splits(seed=0):
    """Pixels scaled to [0, 1], labels, and the train / validation / test index arrays.

    The same 70 / 15 / 15 split, fixed by the seed, as the autoencoder lesson.
    """
    from sklearn.datasets import load_digits

    digits = load_digits()
    pixels = digits.data.astype(np.float64) / 16.0
    labels = digits.target.astype(int)
    order = np.random.default_rng(seed).permutation(len(pixels))
    n_train = int(0.70 * len(pixels))
    n_val = int(0.15 * len(pixels))
    train = np.sort(order[:n_train])
    val = np.sort(order[n_train:n_train + n_val])
    test = np.sort(order[n_train + n_val:])
    return pixels, labels, train, val, test


def logmeanexp(values, axis=-1):
    """log of the mean of exp(values), computed without overflow."""
    top = np.max(values, axis=axis, keepdims=True)
    return np.squeeze(top, axis=axis) + np.log(np.mean(np.exp(values - top), axis=axis))


def rounded(values, digits=5):
    """Nested lists of floats rounded for a small JSON file."""
    return np.round(np.asarray(values, dtype=np.float64), digits).tolist()
