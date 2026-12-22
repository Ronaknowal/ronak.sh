"""Coupling flows in PyTorch, and the handwritten digits prepared for them.

Every layer maps x towards noise and returns (output, log|det|), one log-determinant per example;
every layer has an inverse. A flow is a list of such layers and a standard normal at the end.
"""
import math

import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn

LEVELS = 17                                                         # a pixel of the digits is a whole number 0..16


class Coupling(nn.Module):
    """One affine coupling layer. mask is 1 where a number passes through, 0 where it is changed."""

    def __init__(self, mask, hidden, dropout=0.0):
        super().__init__()
        D = len(mask)
        self.register_buffer("mask", mask.float())
        self.net = nn.Sequential(nn.Linear(D, hidden), nn.Tanh(), nn.Dropout(dropout),
                                 nn.Linear(hidden, hidden), nn.Tanh(), nn.Dropout(dropout), nn.Linear(hidden, 2 * D))
        nn.init.zeros_(self.net[-1].weight)                         # s = t = 0: the layer starts as "do nothing"
        nn.init.zeros_(self.net[-1].bias)
        self.scale = nn.Parameter(torch.ones(D))

    def s_and_t(self, passed):
        s, t = self.net(passed * self.mask).chunk(2, dim=1)
        return self.scale * torch.tanh(s) * (1 - self.mask), t * (1 - self.mask)

    def forward(self, x):
        s, t = self.s_and_t(x)
        return x * torch.exp(s) + t, s.sum(1)

    def inverse(self, z):
        s, t = self.s_and_t(z)
        return (z - t) * torch.exp(-s)


class RealNVP(nn.Module):
    def __init__(self, masks, hidden, dropout=0.0):
        super().__init__()
        self.layers = nn.ModuleList(Coupling(m, hidden, dropout) for m in masks)

    def forward(self, x):
        total = torch.zeros(len(x), dtype=x.dtype)
        for layer in self.layers:
            x, logdet = layer(x)
            total = total + logdet
        return x, total

    def inverse(self, z):
        for layer in reversed(self.layers):
            z = layer.inverse(z)
        return z

    def log_prob(self, x):
        z, logdet = self(x)
        return -0.5 * (z ** 2).sum(1) - 0.5 * x.shape[1] * math.log(2 * math.pi) + logdet


class PixelLayer:
    """A one-pixel-at-a-time layer made of training counts: y -> cumulative share -> standard normal.

    Within one of the 17 bins the density is flat, so on its own (with a normal base) this layer IS
    the model that draws every pixel independently from its own histogram.
    """

    def __init__(self, values):                                     # values: whole numbers, images x 64
        counts = np.stack([(values == k).sum(0) for k in range(LEVELS)], axis=1) + 1.0
        self.P = torch.tensor(counts / counts.sum(1, keepdims=True), dtype=torch.float64)
        self.C = torch.cat([torch.zeros(len(self.P), 1, dtype=torch.float64), self.P.cumsum(1)], dim=1)
        self.pixel = torch.arange(len(self.P))

    def forward(self, y):
        k = (y * LEVELS).floor().long().clamp(0, LEVELS - 1)
        p = self.P[self.pixel, k]
        c = (self.C[self.pixel, k] + (y * LEVELS - k) * p).clamp(1e-12, 1 - 1e-12)
        h = torch.special.ndtri(c)                                  # the normal quantile
        return h, (torch.log(LEVELS * p) + 0.5 * h ** 2 + 0.5 * math.log(2 * math.pi)).sum(1)

    def inverse(self, h):
        c = torch.special.ndtr(h)
        k = (c[..., None] >= self.C[:, 1:-1]).sum(-1)
        return (k + (c - self.C[self.pixel, k]) / self.P[self.pixel, k]) / LEVELS


def load_digit_splits():
    """1,257 training, 269 validation and 271 test digits: the split of the VAE lesson."""
    digits = load_digits()
    order = np.random.default_rng(0).permutation(len(digits.data))
    a = int(0.70 * len(order))
    b = a + int(0.15 * len(order))
    parts = [np.sort(p) for p in (order[:a], order[a:b], order[b:])]
    return [(np.rint(digits.data[p]).astype(int), digits.target[p]) for p in parts]


def add_noise(values, rng):
    """Dequantisation: v in {0..16} becomes a uniform point of [v/17, (v+1)/17)."""
    return torch.tensor((values + rng.random(values.shape)) / LEVELS, dtype=torch.float64)


def bits_per_pixel(log_density):
    """log p(y) in nats, y in [0, 1)^64 -> bits per pixel for the whole-number image."""
    return math.log2(LEVELS) - log_density / (64 * math.log(2))


def digit_masks(layers, seed):
    """Checkerboards and random halves in turn, each followed by its opposite."""
    g = torch.Generator().manual_seed(seed)
    board = torch.tensor([(i // 8 + i % 8) % 2 for i in range(64)])
    masks = []
    for j in range(layers // 2):
        m = board if j % 2 == 0 else (torch.randperm(64, generator=g) < 32).long()
        masks += [m, 1 - m]
    return masks
