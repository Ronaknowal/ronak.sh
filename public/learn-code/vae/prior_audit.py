"""Sample digits from each VAE's prior and audit them as the autoencoder lesson did: decode
1,000 codes z ~ N(0, I), count decoded images that are off the data, and see which digits appear.
Then find the holes: regions the prior visits but the encoded training images do not.

Holes are measured with the aggregate posterior, the average of every training image's q(z | x):
    q_agg(z) = (1/N) sum_n N(z; mu_n, sigma_n^2)
A prior draw lands in a hole when q_agg(z) < 0.1 p(z).
"""
import json

import numpy as np

from vae_common import HERE, load_digit_splits, rounded

pixels, labels, train, val, test = load_digit_splits()
with open(HERE / "digits-models.json", encoding="utf-8") as f:
    saved = json.load(f)


def decode(decoder, z):
    V1, c1, V2, c2 = (np.array(w) for w in decoder)
    return 1.0 / (1.0 + np.exp(-(np.tanh(z @ V1 + c1) @ V2 + c2)))


def encode_mean(encoder, x):
    W1, b1, W2, b2 = (np.array(w) for w in encoder)
    return (np.tanh(x @ W1 + b1) @ W2 + b2)[:, :2]


def nearest(images, refs):
    d2 = (images ** 2).sum(1)[:, None] + (refs ** 2).sum(1)[None, :] - 2 * images @ refs.T
    i = d2.argmin(axis=1)
    return np.sqrt(np.maximum(d2[np.arange(len(images)), i], 0) / images.shape[1]), i


def aggregate(mu, sigma, z):
    """q_agg at each row of z."""
    a = (z[:, None, :] - mu[None, :, :]) / sigma[None, :, :]
    dens = np.exp(-0.5 * (a ** 2).sum(axis=2)) / (2 * np.pi * sigma.prod(axis=1))[None, :]
    return dens.mean(axis=1)


rng = np.random.default_rng(42)
z_prior = rng.standard_normal((1000, 2))
p_prior = np.exp(-0.5 * (z_prior ** 2).sum(1)) / (2 * np.pi)
results = {}
print("beta   threshold  off the data   in holes   off the data: in holes / elsewhere   digits 0-9 among on-data images")
for beta in saved["betas"]:
    m = saved["models"][str(beta)]
    # yardstick: 95th percentile of the nearest-training distance of decoded test means
    test_dist, _ = nearest(decode(m["decoder"], encode_mean(m["encoder"], pixels[test])), pixels[train])
    threshold = float(np.quantile(test_dist, 0.95))
    images = decode(m["decoder"], z_prior)
    dist, idx = nearest(images, pixels[train])
    off = dist > threshold
    mu, sigma = np.array(m["train_mu"]), np.array(m["train_sigma"])
    hole = aggregate(mu, sigma, z_prior) < 0.1 * p_prior
    counts = np.bincount(labels[train][idx[~off]], minlength=10)
    rate = lambda mask: f"{off[mask].mean():6.3f}" if mask.any() else "     -"     # no draws in that group
    print(f"{beta:5.2f}   {threshold:.4f}     {off.mean():6.3f}      {hole.mean():6.3f}       {rate(hole)} / {rate(~hole)}"
          f"              {counts.tolist()}")
    results[str(beta)] = {"threshold": threshold, "off": float(off.mean()), "hole": float(hole.mean()),
                          "counts": counts.tolist()}

# The KL term splits into the code's information about which image it came from and the
# distance of the aggregate posterior from the prior (Hoffman and Johnson, 2016).
print("\nbeta   mean KL per image   KL(q_agg || prior)   the rest: information about the image")
for beta in saved["betas"]:
    m = saved["models"][str(beta)]
    mu, sigma = np.array(m["train_mu"]), np.array(m["train_sigma"])
    pick = rng.integers(0, len(mu), 4000)
    z = mu[pick] + sigma[pick] * rng.standard_normal((4000, 2))
    log_q = np.log(aggregate(mu, sigma, z))
    log_p = -np.log(2 * np.pi) - 0.5 * (z ** 2).sum(1)
    marginal = float(np.mean(log_q - log_p))
    mean_kl = float(np.mean(0.5 * (mu ** 2 + sigma ** 2 - 1 - 2 * np.log(sigma)).sum(1)))
    print(f"{beta:5.2f}   {mean_kl:10.3f}         {marginal:10.3f}          {mean_kl - marginal:10.3f}")
    results[str(beta)].update({"mean_kl": mean_kl, "marginal_kl": marginal})

with open(HERE / "prior-audit.json", "w", encoding="utf-8") as f:
    # training images as 64 letters each, 'a' for grey level 0 up to 'q' for 16, for the lesson's probe
    letters = ["".join(chr(97 + int(round(v * 16))) for v in row) for row in pixels[train]]
    json.dump({"z": rounded(z_prior, 4), "results": results, "train_pixels": letters}, f)
print("saved prior-audit.json")
