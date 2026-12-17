"""Shared pieces for the GAN variants programmes.

Two kinds of data are used.
- Museum visit durations in hours (visits.json), the same 256 visits as in the GAN
  fundamentals lesson, drawn from a known two-group process: 60% quick visits
  (0.75 +- 0.15 h) and 40% full tours (2.0 +- 0.3 h).
- The 8x8 handwritten digits that ship with scikit-learn (1,797 images, no download).
  Pixels run from 0 to 16; the programmes rescale them to [-1, 1], the range of tanh.

Contents
- the visit process: density and cumulative distribution
- the digits, split once into 1,500 training and 297 held-out images
- a digit classifier (logistic regression on the 64 pixels), used only to read
  which digit a generated image looks like
- fidelity and coverage counted with k-nearest-neighbour balls, as in the
  fundamentals lesson, here on 64-pixel vectors
"""
import json
from math import erf, sqrt
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent

# ----- the visit process -----

WEIGHTS = np.array([0.6, 0.4])
MEANS = np.array([0.75, 2.0])
SDS = np.array([0.15, 0.3])
LOG_SQRT_2PI = 0.5 * np.log(2 * np.pi)
_erf = np.vectorize(erf)


def normal_pdf(x, mean, sd):
    return np.exp(-0.5 * ((x - mean) / sd) ** 2 - LOG_SQRT_2PI) / sd


def normal_cdf(x, mean, sd):
    return 0.5 * (1.0 + _erf((np.asarray(x, dtype=float) - mean) / (sd * sqrt(2.0))))


def visit_pdf(x):
    return sum(w * normal_pdf(x, m, s) for w, m, s in zip(WEIGHTS, MEANS, SDS))


def visit_cdf(x):
    return sum(w * normal_cdf(x, m, s) for w, m, s in zip(WEIGHTS, MEANS, SDS))


def load_visits():
    return json.loads((HERE / "visits.json").read_text())


# ----- the digits -----

def load_digits_split():
    """Images in [-1, 1] with shape (n, 8, 8), labels, and one fixed split."""
    from sklearn.datasets import load_digits
    d = load_digits()
    images = d.images.astype(np.float32) / 8.0 - 1.0
    order = np.random.default_rng(0).permutation(len(images))
    return images, d.target, order[:1500], order[1500:]


def digit_classifier(images, labels):
    """Logistic regression on 64 pixels; reads which digit an image looks like."""
    from sklearn.linear_model import LogisticRegression
    return LogisticRegression(max_iter=3000).fit(images.reshape(len(images), -1), labels)


def to_counts(images):
    """Back to the 0..16 pixel scale of the data set, rounded, for printing."""
    return np.clip(np.rint((np.asarray(images) + 1.0) * 8.0), 0, 16).astype(int)


# ----- fidelity and coverage on image vectors -----

def _distances(a, b):
    return np.sqrt(((a[:, None, :] - b[None, :, :]) ** 2).sum(-1))


def fidelity_coverage(real, fake, k=3):
    """Share of generated images inside some real image's k-NN ball (fidelity), and
    share of real images inside some generated image's k-NN ball (coverage)."""
    real, fake = real.reshape(len(real), -1), fake.reshape(len(fake), -1)
    r_real = np.sort(_distances(real, real), axis=1)[:, k]
    r_fake = np.sort(_distances(fake, fake), axis=1)[:, k]
    d = _distances(fake, real)
    return float((d <= r_real[None, :]).any(1).mean()), float((d.T <= r_fake[None, :]).any(1).mean())


def write_json(name, obj):
    (HERE / name).write_text(json.dumps(obj, separators=(",", ":")))
