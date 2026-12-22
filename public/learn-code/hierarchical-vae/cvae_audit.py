"""Ask each conditional VAE for every digit and audit what comes back; then estimate log p(x).

Reads the seed-0 models saved by cvae_digits.py (weights rounded to five decimals).

1. Samples: for each digit y, 100 codes from the model's prior p(z | y), decoded with y.  A
   logistic regression on the training pixels names each decoded image; an image is off the
   data when it is farther from every training image than 95% of decoded test images are (the
   VAE lesson's yardstick).  The plain VAE cannot be asked for a digit: its 1,000 prior samples
   are only counted.
2. Holes, per digit: a code z drawn from p(z | y) is in a hole when the encoded training images
   of that digit put less than a tenth of p(z | y)'s density there.
3. log p(x) by importance sampling with K = 1,000 draws.  For a CVAE, p(x) = sum_y p(y) p(x | y):
   one estimate of p(x | y) per digit, combined.  Bayes' rule then names the digit of each test
   image from the generative model alone.
Writes cvae-audit.json for the lesson's drawings.
"""
import json
import math

import numpy as np

from hvae_common import HERE, LOG_2PI, digit_classifier, load_digit_splits, logmeanexp, nearest, rounded

pixels, labels, train, val, test = load_digit_splits()
with open(HERE / "cvae-models.json", encoding="utf-8") as f:
    saved = json.load(f)["models"]
names = {"vae": "VAE", "cvae": "CVAE, N(0, I) prior", "cvae-prior": "CVAE, learned p(z | y)"}
counts_train = np.bincount(labels[train], minlength=10)
log_py = np.log(counts_train / len(train))
onehot = np.eye(10)


def mlp(layers, v):
    W1, b1, W2, b2 = (np.array(w) for w in layers)
    return np.tanh(v @ W1 + b1) @ W2 + b2


def withlabel(kind, v, y):
    return v if kind == "vae" else np.concatenate([v, onehot[y]], axis=-1)


def encode(kind, m, x, y):
    out = mlp(m["encoder"], withlabel(kind, x, y))
    return out[..., :2], np.exp(0.5 * out[..., 2:])


def decode(kind, m, z, y):
    return 1.0 / (1.0 + np.exp(-mlp(m["decoder"], withlabel(kind, z, y))))


def prior(kind, m, y):
    if kind == "cvae-prior":
        return np.array(m["prior_mean"])[y], np.array(m["prior_sd"])[y]
    return np.zeros((len(y), 2)), np.ones((len(y), 2))


def density(z, mu, sd):
    """Density at each row of z of an equal mixture of the Gaussians N(mu_n, sd_n^2)."""
    a = (z[:, None, :] - mu[None]) / sd[None]
    return (np.exp(-0.5 * (a ** 2).sum(2)) / (2 * np.pi * sd.prod(1))[None]).mean(1)


clf = digit_classifier(pixels, labels, train)
print(f"digit classifier (logistic regression on pixels): test accuracy {clf.score(pixels[test], labels[test]):.3f}")

rng = np.random.default_rng(42)
audit = {}
print("\n1-2. 100 samples asked for each digit, decoded means")
print("model                     yardstick   named as asked   off the data   codes in holes")
for kind, m in saved.items():
    mu_t, _ = encode(kind, m, pixels[test], labels[test])
    threshold = float(np.quantile(nearest(decode(kind, m, mu_t, labels[test]), pixels[train])[0], 0.95))
    if kind == "vae":
        z = rng.standard_normal((1000, 2))
        images = decode(kind, m, z, None)
        dist, _ = nearest(images, pixels[train])
        named = clf.predict(images)
        audit[kind] = {"threshold": threshold, "off": float((dist > threshold).mean()),
                       "named_counts": np.bincount(named, minlength=10).tolist()}
        print(f"{names[kind]:24s}  {threshold:.4f}       (cannot ask)       {audit[kind]['off']:.3f}          see the lesson's VAE audit")
        print(f"   the 1,000 samples are named as digits 0-9: {audit[kind]['named_counts']}")
        continue
    y = np.repeat(np.arange(10), 100)
    pm, ps = prior(kind, m, y)
    z = pm + ps * rng.standard_normal((1000, 2))
    images = decode(kind, m, z, y)
    dist, _ = nearest(images, pixels[train])
    off = dist > threshold
    agree = clf.predict(images) == y
    mu_tr, sd_tr = encode(kind, m, pixels[train], labels[train])
    hole = np.zeros(1000, dtype=bool)
    for d in range(10):
        rows, own = y == d, labels[train] == d
        p_here = np.exp(-0.5 * (((z[rows] - pm[rows]) / ps[rows]) ** 2).sum(1)) / (2 * np.pi * ps[rows].prod(1))
        hole[rows] = density(z[rows], mu_tr[own], sd_tr[own]) < 0.1 * p_here
    audit[kind] = {"threshold": threshold, "agree": float(agree.mean()), "off": float(off.mean()), "hole": float(hole.mean()),
                   "agree_by_digit": [float(agree[y == d].mean()) for d in range(10)],
                   "hole_by_digit": [float(hole[y == d].mean()) for d in range(10)]}
    print(f"{names[kind]:24s}  {threshold:.4f}        {agree.mean():.3f}           {off.mean():.3f}          {hole.mean():.3f}")
    print(f"   named as asked, digits 0-9: {[round(v, 2) for v in audit[kind]['agree_by_digit']]}")
    print(f"   codes in holes, digits 0-9: {[round(v, 2) for v in audit[kind]['hole_by_digit']]}")


def log_weights(kind, m, x, y, k):
    """log p(x, z | y) - log q(z | x, y) for k draws per image (the VAE ignores y): shape (images, k)."""
    mu, sd = encode(kind, m, x, y)
    pm, ps = (np.zeros_like(mu), np.ones_like(mu)) if kind == "vae" else prior(kind, m, y)
    eps = rng.standard_normal((len(x), k, 2))
    z = mu[:, None] + sd[:, None] * eps
    yy = None if kind == "vae" else np.repeat(y[:, None], k, axis=1)
    r = decode(kind, m, z, yy)
    sx = math.exp(m["log_sx"])
    log_lik = -32 * LOG_2PI - 64 * math.log(sx) - ((x[:, None] - r) ** 2).sum(2) / (2 * sx ** 2)
    log_p = (-0.5 * LOG_2PI - np.log(ps[:, None]) - 0.5 * ((z - pm[:, None]) / ps[:, None]) ** 2).sum(2)
    log_q = (-0.5 * LOG_2PI - np.log(sd[:, None]) - 0.5 * eps ** 2).sum(2)
    return log_lik + log_p - log_q


print("\n3. Importance-weighted estimates with K = 1,000 draws, nats per test image")
x, k = pixels[test], 1000
estimates = {}
for kind, m in saved.items():
    if kind == "vae":
        est = np.concatenate([logmeanexp(log_weights(kind, m, x[i:i + 30], None, k), axis=1) for i in range(0, len(x), 30)])
        estimates[kind] = {"log_px": float(est.mean())}
        print(f"  {names[kind]:24s} log p(x) >= {est.mean():6.2f}")
        continue
    per_label = np.stack([np.concatenate([logmeanexp(log_weights(kind, m, x[i:i + 30], np.full(len(x[i:i + 30]), d), k), axis=1)
                                          for i in range(0, len(x), 30)]) for d in range(10)], axis=1)   # (images, 10)
    joint = per_label + log_py[None]
    log_px = logmeanexp(joint, axis=1) + math.log(10)              # log sum_y p(y) p(x | y)
    own = per_label[np.arange(len(x)), labels[test]]
    guess = joint.argmax(axis=1)
    estimates[kind] = {"log_px": float(log_px.mean()), "log_px_given_y": float(own.mean()), "bayes_accuracy": float((guess == labels[test]).mean())}
    print(f"  {names[kind]:24s} log p(x | y) >= {own.mean():6.2f}   log p(x) >= {log_px.mean():6.2f}   digit named by Bayes' rule: {(guess == labels[test]).mean():.3f} of test images")

with open(HERE / "cvae-audit.json", "w", encoding="utf-8") as f:
    # images as 64 letters each, 'a' for grey level 0 up to 'q' for 16, for the lesson's labs
    letters = lambda rows: ["".join(chr(97 + int(round(v * 16))) for v in row) for row in rows]
    json.dump({"audit": audit, "estimates": estimates, "train_pixels": letters(pixels[train]), "test_pixels": letters(pixels[test])}, f)
print("saved cvae-audit.json")
