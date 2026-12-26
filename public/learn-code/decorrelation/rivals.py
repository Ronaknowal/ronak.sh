"""What the learned features have to beat: untrained rules, a closed form, and training on the labels.

measurements   eight numbers written down by somebody who knows how the suitcases are drawn. No training, no settings.
fit_pca        main directions of the photographs, no pairs used
fit_cca        linear canonical correlation: the directions that two photographs of a case share most
with_labels    the same encoder trained only on the labelled cases
"""
import numpy as np
import torch

from cases import SIZE
from networks import encode, start

RIDGES, DIRECTIONS = [.001, .01, .1, 1], [4, 6, 8, 12, 16, 32]
PCA_DIRECTIONS = [4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192]
LABEL_RATES, LABEL_STEPS = [.0003, .001, .003], [150, 300, 600, 1200]


def measurements(x):
    """Find the case by its brightness, then measure around its middle."""
    picture = ((x + 1) / 3).reshape(-1, 3, SIZE, SIZE)
    grey, along = picture.mean(1), np.arange(SIZE, dtype=float)
    mass = np.clip(grey - .18, 0, None)
    total, columns, rows = mass.sum((1, 2)), mass.sum(1), mass.sum(2)
    cx, cy = (columns * along).sum(1) / total, (rows * along).sum(1) / total
    wide = np.sqrt((columns * (along - cx[:, None]) ** 2).sum(1) / total)
    high = np.sqrt((rows * (along - cy[:, None]) ** 2).sum(1) / total)
    X, Y = along[None, None] - cx[:, None, None], along[None, :, None] - cy[:, None, None]
    half = np.where(high > wide, 5.7, 4.)[:, None, None]

    def window(x0, y0, a, b):
        return np.exp(-((X - x0) / a) ** 4 - ((Y - y0) / b) ** 4)

    def brightness(k):
        return (grey * k).sum((1, 2)) / k.sum((1, 2))

    red, blue, body = picture[:, 0], picture[:, 2], brightness(window(0, 0, 3, 3))
    return np.stack([
        (blue * mass).sum((1, 2)) / (red * mass).sum((1, 2)),                       # colour family
        high / wide,                                                                # shape
        brightness(window(1, 0, 3, .6)) / body,                                     # belt
        brightness(window(-1.8, 0, .6, 3)) / body,                                  # strap
        brightness(window(1.6, half / 2, 1.8, 1)) / body,                           # pocket
        (np.abs(blue - red) * window(1.6, half / 2, 1.8, 1)).sum((1, 2)) / body,    # pocket is grey
        brightness(window(2, -half / 2, 1, .9)) / body,                             # sticker
        ((blue - red) * window(2, -half / 2, 1, 1)).sum((1, 2)) / body], 1)         # sticker is yellow


def fit_pca(pool):
    x = pool.reshape(-1, pool.shape[-1]).astype(float)
    mean = x.mean(0)
    _, U = np.linalg.eigh((x - mean).T @ (x - mean) / len(x))
    return mean, U[:, ::-1]


def fit_cca(pool, ridge):
    """All ordered pairs of different photographs of a case are pairs. ridge: share of the mean variance added
    to every direction. Returns the mean, the directions (best first) and their correlations."""
    cases, views, size = pool.shape
    x = pool.astype(float) - pool.mean((0, 1), dtype=float)
    flat, sums = x.reshape(-1, size), x.sum(1)
    within = flat.T @ flat
    one = within / (cases * views)                                                  # covariance of one photograph
    between = (sums.T @ sums - within) / (cases * views * (views - 1))              # of two photographs of a case
    values, U = np.linalg.eigh(one + ridge * np.trace(one) / size * np.eye(size))
    whiten = U / np.sqrt(values)
    shared, E = np.linalg.eigh(whiten.T @ between @ whiten)
    return pool.mean((0, 1), dtype=float), (whiten @ E)[:, ::-1], shared[::-1]


def with_labels(x, y, asked, rate, steps, seed, device="cpu"):
    """One network for each row of y (networks x cases). x: networks x cases x photographs x 768.
    Batches of up to 32, AdamW with decay .01. Returns {steps: answers for the asked photographs}."""
    n, cases, views = x.shape[:3]
    x, y, asked = [torch.as_tensor(a, device=device) for a in (x, y.astype(np.float32), asked)]
    first = start(seed, n, 32)[:4]
    last = [torch.zeros(n, 64, 1), torch.zeros(n, 1, 1)]
    w = [p.to(device).requires_grad_() for p in first + last]
    optimiser = torch.optim.AdamW(w, lr=rate, weight_decay=.01)
    g, me, said = torch.Generator().manual_seed(seed), torch.arange(n, device=device)[:, None], {}
    size = min(32, cases)
    for s in range(1, max(steps) + 1):
        i = torch.randint(0, cases, (n, size), generator=g).to(device)
        v = torch.randint(0, views, (n, size), generator=g).to(device)
        score = (encode(x[me, i, v], w, 0.) @ w[4] + w[5])[..., 0]
        loss = torch.nn.functional.binary_cross_entropy_with_logits(score, y[me, i], reduction="none").mean(1).sum()
        optimiser.zero_grad(); loss.backward(); optimiser.step()
        if s in steps:
            with torch.no_grad():
                said[s] = ((encode(asked.expand(n, -1, -1), w, 0.) @ w[4] + w[5])[..., 0] > 0).cpu().numpy()
    return said
