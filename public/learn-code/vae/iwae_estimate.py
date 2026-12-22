"""How likely are the test digits under the beta = 1 VAE?  log p(x) has no formula, so estimate it
by importance sampling with the encoder as the proposal:

    L_K = log (1/K) sum_k p(x, z_k) / q(z_k | x),   z_k ~ q(z | x)

L_1 is the ELBO; L_K rises with K towards log p(x) (Burda et al., theorem 1).
Then densities with exact formulas for comparison: probabilistic PCA from scikit-learn with two
and with ten components.  Writes iwae.json for the lesson's drawing.
"""
import json
import math

import numpy as np
from sklearn.decomposition import PCA

from vae_common import HERE, LOG_2PI, load_digit_splits, logmeanexp

with open(HERE / "digits-models.json", encoding="utf-8") as f:
    saved = json.load(f)["models"]["1.0"]
W1, b1, W2, b2 = (np.array(w) for w in saved["encoder"])
V1, c1, V2, c2 = (np.array(w) for w in saved["decoder"])
log_sx = saved["log_sx"]

pixels, labels, train, val, test = load_digit_splits()
x = pixels[test]


def log_weights(x, k, rng):
    """log p(x, z) - log q(z | x) for k draws per image: shape (images, k), 20 images at a time."""
    if len(x) > 20:
        return np.concatenate([log_weights(x[i:i + 20], k, rng) for i in range(0, len(x), 20)])
    out = np.tanh(x @ W1 + b1) @ W2 + b2
    mu, sigma = out[:, :2], np.exp(0.5 * out[:, 2:])
    eps = rng.standard_normal((len(x), k, 2))
    z = mu[:, None, :] + sigma[:, None, :] * eps
    r = 1.0 / (1.0 + np.exp(-(np.tanh(z @ V1 + c1) @ V2 + c2)))          # (images, k, 64)
    log_lik = -32.0 * LOG_2PI - 64.0 * log_sx - ((x[:, None, :] - r) ** 2).sum(axis=2) / (2.0 * math.exp(2.0 * log_sx))
    log_prior = -LOG_2PI - 0.5 * (z ** 2).sum(axis=2)
    log_q = -LOG_2PI - np.log(sigma).sum(axis=1)[:, None] - 0.5 * (eps ** 2).sum(axis=2)
    return log_prior + log_lik - log_q


rng = np.random.default_rng(0)
print(f"{len(test)} test images; nats per image (a density over 64 pixel values)")
print("    K    mean L_K    spread over 5 repeats")
curve = {}
for k in (1, 10, 100, 1000, 5000):
    repeats = [logmeanexp(log_weights(x, k, rng), axis=1).mean() for _ in range(5)]
    curve[k] = float(np.mean(repeats))
    print(f"{k:5d}   {np.mean(repeats):9.2f}   {np.std(repeats):8.3f}")

lw = log_weights(x, 5000, rng)
w = np.exp(lw - lw.max(axis=1, keepdims=True))
ess = w.sum(axis=1) ** 2 / (w ** 2).sum(axis=1)
print(f"effective sample size of 5000 draws, median over images: {np.median(ess):.0f}; smallest: {ess.min():.0f}")

ppca2 = PCA(n_components=2).fit(pixels[train]).score(x)
ppca10 = PCA(n_components=10).fit(pixels[train]).score(x)
print(f"\nprobabilistic PCA, 2 components (PCA.score):  {ppca2:9.2f}")
print(f"probabilistic PCA, 10 components:              {ppca10:9.2f}")
with open(HERE / "iwae.json", "w", encoding="utf-8") as f:
    json.dump({"curve": curve, "ppca2": ppca2, "ppca10": ppca10}, f)
print("saved iwae.json")
