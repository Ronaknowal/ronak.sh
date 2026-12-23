"""Run the saved denoiser with NumPy alone."""
import json
from pathlib import Path
import numpy as np
from scipy.special import expit

SIGMA_DATA = 0.87


def make_denoiser(layers, act="silu"):
    layers = [(np.array(w), np.array(b)) for w, b in layers]

    def D(x, sigma):
        x = np.asarray(x, float)
        root = np.sqrt(sigma**2 + SIGMA_DATA**2)
        h = np.stack([x / root, np.full(x.shape, np.log(sigma) / 4)], -1)
        for i, (w, b) in enumerate(layers):
            h = h @ w.T + b
            if i < len(layers) - 1:
                h = h * expit(h) if act == "silu" else np.maximum(h, 0)
        return SIGMA_DATA**2 / root**2 * x + sigma * SIGMA_DATA / root * h[..., 0]

    return D


def load(name="silu-0"):
    saved = json.loads((Path(__file__).parent / "sampler-net.json").read_text())
    return make_denoiser(saved["networks"][name], name[:4])
