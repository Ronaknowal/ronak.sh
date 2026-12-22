"""Shared data and helpers for the programmes on conditional and hierarchical VAEs.

* The 1,797 handwritten digits that ship inside scikit-learn, split exactly as in the
  autoencoder and VAE lessons (seed 0: 1,257 training, 269 validation, 271 test images).
* Gaussian log densities and the closed-form KL between two diagonal Gaussians.
* A digit classifier and a nearest-training-image yardstick for auditing decoded samples.

Nothing is downloaded.
"""
import math
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
LOG_2PI = math.log(2.0 * math.pi)


def load_digit_splits(seed=0):
    """Pixels scaled to [0, 1], labels, and the train / validation / test index arrays.

    The same 70 / 15 / 15 split, fixed by the seed, as the autoencoder and VAE lessons.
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


def normal_logpdf(x, mean, sd):
    """log N(x; mean, sd^2), elementwise."""
    return -0.5 * LOG_2PI - np.log(sd) - 0.5 * ((x - mean) / sd) ** 2


def gaussian_kl(m1, s1, m2, s2):
    """KL( N(m1, s1^2) || N(m2, s2^2) ), elementwise, in closed form.

    With m2 = 0 and s2 = 1 it is the KL to the standard normal of the VAE lesson.
    """
    return np.log(s2 / s1) + (s1 ** 2 + (m1 - m2) ** 2) / (2.0 * s2 ** 2) - 0.5


def logmeanexp(values, axis=-1):
    """log of the mean of exp(values), computed without overflow."""
    top = np.max(values, axis=axis, keepdims=True)
    return np.squeeze(top, axis=axis) + np.log(np.mean(np.exp(values - top), axis=axis))


def nearest(images, refs):
    """Root-mean-square pixel distance from each image to its nearest reference image, and that image's index."""
    d2 = (images ** 2).sum(1)[:, None] + (refs ** 2).sum(1)[None, :] - 2 * images @ refs.T
    i = d2.argmin(axis=1)
    return np.sqrt(np.maximum(d2[np.arange(len(images)), i], 0) / images.shape[1]), i


def digit_classifier(pixels, labels, train):
    """A multinomial logistic regression on the 64 pixels of the training images, used to name decoded digits."""
    from sklearn.linear_model import LogisticRegression

    return LogisticRegression(max_iter=5000, C=1.0).fit(pixels[train], labels[train])


def code_classifier_accuracy(codes_train, y_train, codes_test, y_test):
    """How well the digit can be read off a code: a logistic regression fitted on training codes, scored on test codes."""
    from sklearn.linear_model import LogisticRegression

    model = LogisticRegression(max_iter=5000).fit(codes_train, y_train)
    return float(model.score(codes_test, y_test))


def rounded(values, digits=5):
    """Nested lists of floats rounded for a small JSON file."""
    return np.round(np.asarray(values, dtype=np.float64), digits).tolist()
