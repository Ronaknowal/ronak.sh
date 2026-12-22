"""Scores for sets of generated images, written from their definitions.

Every score takes a set of images as an (n, 64) array of grey levels in [0, 1]. A small digit
classifier plays the part Inception-v3 plays in published scores: its class probabilities feed
the Inception Score and its 64 hidden activations are the features of every other score.
It is the reader of the latent diffusion lesson, trained on the 1,257 training digits.
"""
from pathlib import Path

import numpy as np
from scipy.linalg import sqrtm

HERE = Path(__file__).resolve().parent


# ---------------------------------------------------------------- the data and the reader
def load_digit_splits(seed=0):
    """Pixels in [0, 1], labels and the training / held-out indices of the VAE lesson's split
    (its validation and test parts together are the 540 held-out images)."""
    from sklearn.datasets import load_digits

    digits = load_digits()
    order = np.random.default_rng(seed).permutation(len(digits.data))
    n_train, n_val = int(0.70 * len(order)), int(0.15 * len(order))
    held = np.concatenate([np.sort(order[n_train:n_train + n_val]), np.sort(order[n_train + n_val:])])
    return digits.data / 16.0, digits.target.astype(int), np.sort(order[:n_train]), held


class Reader:
    """64 pixels -> 64 hidden units (ReLU) -> 10 class probabilities."""

    def __init__(self, pixels, labels, hidden=64, seed=0):
        from sklearn.neural_network import MLPClassifier

        self.net = MLPClassifier(hidden_layer_sizes=(hidden,), max_iter=2000, random_state=seed).fit(pixels, labels)

    def features(self, images):
        return np.maximum(0, images @ self.net.coefs_[0] + self.net.intercepts_[0])

    def probabilities(self, images):
        return self.net.predict_proba(images)


# ---------------------------------------------------------------- the scores
def inception_score(p):
    """exp of the mean KL between each image's class probabilities and their average."""
    marginal = p.mean(axis=0)
    kl = (p * (np.log(p + 1e-16) - np.log(marginal + 1e-16))).sum(axis=1)
    return float(np.exp(kl.mean()))


def frechet_gaussians(m1, C1, m2, C2):
    """Squared Frechet distance between N(m1, C1) and N(m2, C2): (mean part, covariance part)."""
    root = sqrtm(C1 @ C2).real
    return float(((m1 - m2) ** 2).sum()), float(np.trace(C1 + C2 - 2 * root))


def frechet(a, b, ridge=1e-6):
    """Frechet distance between Gaussians fitted to two sets of features (rows). The ridge keeps
    a covariance invertible when a feature is zero for every image."""
    eye = ridge * np.eye(a.shape[1])
    return sum(frechet_gaussians(a.mean(0), np.cov(a, rowvar=False) + eye, b.mean(0), np.cov(b, rowvar=False) + eye))


def kid(a, b):
    """Unbiased estimate of the squared MMD with the kernel (x.y / d + 1)^3."""
    d, n, m = a.shape[1], len(a), len(b)
    kernel = lambda x, y: (x @ y.T / d + 1) ** 3
    kaa, kbb, kab = kernel(a, a), kernel(b, b), kernel(a, b)
    within_a = (kaa.sum() - np.trace(kaa)) / (n * (n - 1))     # pairs of two different images only
    within_b = (kbb.sum() - np.trace(kbb)) / (m * (m - 1))
    return float(within_a + within_b - 2 * kab.mean())


def distances(a, b):
    """Euclidean distance between every row of a and every row of b."""
    return np.sqrt(np.maximum((a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T, 0))


def neighbour_scores(real, fake, k=5):
    """Precision, recall, density and coverage. Every ball reaches from a point to its k-th
    nearest neighbour in its own set (column 0 of a sorted row is the point itself)."""
    real_radius = np.sort(distances(real, real), axis=1)[:, k]
    fake_radius = np.sort(distances(fake, fake), axis=1)[:, k]
    d = distances(real, fake)
    in_real = d <= real_radius[:, None]          # row i, column j: fake j lies in the ball of real i
    in_fake = d <= fake_radius[None, :]          # row i, column j: real i lies in the ball of fake j
    return {"precision": float(in_real.any(axis=0).mean()), "recall": float(in_fake.any(axis=1).mean()),
            "density": float(in_real.sum(axis=0).mean() / k), "coverage": float(in_real.any(axis=1).mean())}


def nearest(images, bank):
    """RMS pixel distance from each image to its nearest image in the bank, and that image's row."""
    d = distances(images, bank) / np.sqrt(images.shape[1])
    return d.min(axis=1), d.argmin(axis=1)


# ---------------------------------------------------------------- the generators under test
def blur(images, side=0.15):
    """Mix each pixel with its neighbours: weights (side, 1 - 2 side, side) down, then across."""
    out = np.pad(images.reshape(-1, 8, 8), ((0, 0), (1, 1), (1, 1)))
    out = side * out[:, :-2] + (1 - 2 * side) * out[:, 1:-1] + side * out[:, 2:]
    return (side * out[:, :, :-2] + (1 - 2 * side) * out[:, :, 1:-1] + side * out[:, :, 2:]).reshape(-1, 64)


def candidates():
    """540 images each, from samples.npz (written by make_samples.py)."""
    saved = np.load(HERE / "samples.npz")
    return {name: saved[name][:540] / 255.0 for name in
            ("copier", "drops 8 and 9", "blurs", "ten images", "noise in 10%", "latent diffusion", "VAE")}
