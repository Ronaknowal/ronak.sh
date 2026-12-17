"""Pick codes in different ways, decode them, and ask whether the result looks like the data.

Reads the trained 2-number autoencoder saved by autoencoder_torch.py.

The yardstick: decode the code of every test image and measure how far each
reconstruction is from its nearest training image (root-mean-square over the pixels).
The 95th percentile of those distances is the threshold. A decoded image farther from
every training image than that is called "off the data": it is unlike anything the
decoder produces for a real digit. It is a rough proxy, not a judge of handwriting.
Writes sampling-audit.json.
"""
import json

import numpy as np

from ae_common import nearest_distance, rounded


def decode(layers, codes):
    a = codes
    for layer, act in zip(layers[2:], ("tanh", "sigmoid")):
        a = a @ np.array(layer["W"]) + np.array(layer["b"])
        a = np.tanh(a) if act == "tanh" else 1.0 / (1.0 + np.exp(-a))
    return a


def nearest_label(queries, references, labels):
    """The digit of the nearest training image: a rough reading of what a decoded image shows."""
    q2 = (queries ** 2).sum(axis=1)[:, None]
    r2 = (references ** 2).sum(axis=1)[None, :]
    return labels[np.argmin(q2 + r2 - 2.0 * queries @ references.T, axis=1)]


def pixels_of(strings):
    return np.array([[int(ch, 17) for ch in s] for s in strings]) / 16.0


saved = json.load(open("code-plane-model.json"))
layers = saved["layers"]
train_codes = np.array(saved["train"]["codes"])
train_labels = np.array(saved["train"]["labels"])
train_pixels = pixels_of(saved["train"]["pixels"])
test_codes = np.array(saved["test"]["codes"])

reference = nearest_distance(decode(layers, test_codes), train_pixels)
threshold = np.quantile(reference, 0.95)
print(f"threshold (95th percentile for decoded test codes): {threshold:.4f}")

rng = np.random.default_rng(5)
n = 1000
low, high = train_codes.min(axis=0), train_codes.max(axis=0)
mean, cov = train_codes.mean(axis=0), np.cov(train_codes.T)
pairs = rng.integers(0, len(train_codes), size=(4 * n, 2))
pairs = pairs[train_labels[pairs[:, 0]] != train_labels[pairs[:, 1]]][:n]   # two different digits
ways = {
    "training codes themselves": train_codes[rng.choice(len(train_codes), n, replace=False)],
    "midpoint of two different digits": 0.5 * (train_codes[pairs[:, 0]] + train_codes[pairs[:, 1]]),
    "uniform over the box around the codes": rng.uniform(low, high, size=(n, 2)),
    "Gaussian with the codes' mean and covariance": rng.multivariate_normal(mean, cov, size=n),
    "standard Gaussian N(0, I)": rng.normal(size=(n, 2)),
    "uniform over a box twice as wide": rng.uniform(1.5 * low - 0.5 * high, 1.5 * high - 0.5 * low, size=(n, 2)),
}
results = {}
for name, codes in ways.items():
    images = decode(layers, codes)
    distances = nearest_distance(images, train_pixels)
    off = float((distances > threshold).mean())
    on = distances <= threshold
    shown = np.bincount(nearest_label(images[on], train_pixels, train_labels), minlength=10)
    results[name] = {"off": off, "digits": shown.tolist(), "codes": rounded(codes[:60], 3),
                     "distances": rounded(distances[:60], 4)}
    print(f"{name:46s} off the data: {off:.3f}   on-data images by nearest digit 0-9: {shown.tolist()}")

span = (high - low)
inside = float((np.abs(ways["standard Gaussian N(0, I)"]) <= 2).all(axis=1).mean())
print(f"box around the codes: {np.round(low, 2)} to {np.round(high, 2)}")
print(f"the square from -2 to 2 holds {inside:.3f} of the N(0, I) draws and is "
      f"{100 * 16.0 / (span[0] * span[1]):.1f}% of the box's area")
with open("sampling-audit.json", "w") as f:
    json.dump({"threshold": round(float(threshold), 5), "reference": rounded(reference, 5), "ways": results},
              f, separators=(",", ":"))
print("saved sampling-audit.json")
