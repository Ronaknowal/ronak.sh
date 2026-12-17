"""Shared data and small helpers for the autoencoder programmes.

The digits are the 1,797 handwritten digits that ship inside scikit-learn
(sklearn.datasets.load_digits): 8 x 8 images, each pixel an integer from 0 to 16.
Nothing is downloaded; scikit-learn reads the copy installed with it.
"""
import numpy as np


def load_digit_splits(seed=0):
    """Return pixels scaled to [0, 1], labels, and train / validation / test index arrays.

    The split is 70 / 15 / 15 and fixed by the seed. The 1,797 images contain no exact
    duplicates, so no image appears in two splits.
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


def per_example_error(x, r):
    """Mean squared error of each row: one number per image, averaged over its 64 pixels."""
    return ((x - r) ** 2).mean(axis=1)


def mask_pixels(x, fraction, rng):
    """Masking noise: set a random `fraction` of each row's pixels to 0 (a fresh draw per row)."""
    keep = rng.random(x.shape) >= fraction
    return x * keep


def nearest_distance(queries, references):
    """Root-mean-square pixel distance from each query image to its nearest reference image."""
    q2 = (queries ** 2).sum(axis=1)[:, None]
    r2 = (references ** 2).sum(axis=1)[None, :]
    d2 = np.maximum(q2 + r2 - 2.0 * queries @ references.T, 0.0)
    return np.sqrt(d2.min(axis=1) / queries.shape[1])


def rounded(values, digits=4):
    """Nested lists of floats rounded for a small JSON file."""
    return np.round(np.asarray(values, dtype=np.float64), digits).tolist()
