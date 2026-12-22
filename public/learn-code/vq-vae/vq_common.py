"""Shared data and helpers for the VQ-VAE programmes.

The data are the 1,797 handwritten digits that ship inside scikit-learn, split exactly as in the
autoencoder and VAE lessons (seed 0: 1,257 training, 269 validation and 271 test images).

Each 8 x 8 image is cut into four 4 x 4 quarters, read in the order top-left, top-right,
bottom-left, bottom-right. One small encoder, shared by the four quarters, turns each quarter
into a point in the plane; the point is replaced by the nearest row of a codebook, so an image
becomes four codebook indices. Nothing is downloaded.
"""
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
QUARTERS = ("top-left", "top-right", "bottom-left", "bottom-right")


def load_digit_splits(seed=0):
    """Pixels scaled to [0, 1], labels, and the train / validation / test index arrays."""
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


def quarters(images):
    """(n, 64) images -> (n, 4, 16): the four 4 x 4 quarters, each flattened row by row."""
    grid = np.asarray(images).reshape(-1, 8, 8)
    parts = [grid[:, :4, :4], grid[:, :4, 4:], grid[:, 4:, :4], grid[:, 4:, 4:]]
    return np.stack(parts, axis=1).reshape(-1, 4, 16)


def nearest_rows(points, codebook):
    """Index of the nearest codebook row for every point, and the squared distance to it.

    Uses |z - e|^2 = |z|^2 - 2 z.e + |e|^2, so the work is one matrix product rather than a
    (points x rows x width) array of differences.
    """
    flat = points.reshape(-1, points.shape[-1])
    d2 = (flat ** 2).sum(1, keepdims=True) - 2.0 * flat @ codebook.T + (codebook ** 2).sum(1)
    index = d2.argmin(1)
    best = np.maximum(d2[np.arange(len(flat)), index], 0.0)
    return index.reshape(points.shape[:-1]), best.reshape(points.shape[:-1])


def perplexity(index, K):
    """exp(entropy) of how often each row is used: K when all rows are used equally, 1 for one row."""
    counts = np.bincount(np.ravel(index), minlength=K).astype(float)
    p = counts[counts > 0] / counts.sum()
    return float(np.exp(-(p * np.log(p)).sum()))


def init_params(K, seed, hidden=32, width=2):
    """Starting weights, drawn like PyTorch's default (uniform within 1 / sqrt(inputs)).

    Encoder, shared by the quarters: 16 pixels -> hidden tanh units -> a point of `width` numbers.
    Decoder: the four chosen rows side by side (4 x width numbers) -> hidden tanh -> 64 sigmoid
    pixel values. Codebook: K rows, uniform in (-1/K, 1/K). Weight matrices are (inputs, outputs).
    """
    rng = np.random.default_rng(seed)
    layer = lambda n_in, n_out: (rng.uniform(-1, 1, (n_in, n_out)) / np.sqrt(n_in), rng.uniform(-1, 1, n_out) / np.sqrt(n_in))
    W1, b1 = layer(16, hidden)
    W2, b2 = layer(hidden, width)
    V1, c1 = layer(4 * width, hidden)
    V2, c2 = layer(hidden, 64)
    E = rng.uniform(-1.0 / K, 1.0 / K, (K, width))
    return dict(W1=W1, b1=b1, W2=W2, b2=b2, V1=V1, c1=c1, V2=V2, c2=c2, E=E)


def encode(p, images):
    """Encoder outputs z_e, shape (n, 4, width)."""
    return np.tanh(quarters(images) @ p["W1"] + p["b1"]) @ p["W2"] + p["b2"]


def decode(p, rows):
    """Pixel values from the chosen rows, shape (n, 4, width) -> (n, 64)."""
    hidden = np.tanh(rows.reshape(len(rows), -1) @ p["V1"] + p["c1"])
    return 1.0 / (1.0 + np.exp(-(hidden @ p["V2"] + p["c2"])))


def rounded(values, digits=5):
    """Nested lists of floats rounded for a small JSON file."""
    return np.round(np.asarray(values, dtype=np.float64), digits).tolist()
