"""The same images under another resize, another value range and another feature extractor."""
import numpy as np
from scipy.stats import spearmanr

from metrics_core import Reader, candidates, frechet, load_digit_splits

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real = pixels[held]


def resize(images, size, antialias):
    """Bilinear resize of square images. With antialias, a shrinking filter widens to cover every
    source pixel; without it, only the two nearest source pixels are read in each direction."""
    n = int(np.sqrt(images.shape[1]))
    scale = n / size
    centre = (np.arange(size) + 0.5) * scale - 0.5
    reach = max(scale, 1.0) if antialias else 1.0
    w = np.maximum(0, 1 - np.abs(np.arange(n)[None] - np.clip(centre, 0, n - 1)[:, None]) / reach)
    w /= w.sum(1, keepdims=True)
    return np.einsum("ai,bj,nij->nab", w, w, images.reshape(-1, n, n)).reshape(len(images), -1)


print("540 held-out digits against themselves after a change of file handling (true answer: 0)")
large = resize(real, 32, True)                       # the image a generator would hand over at 32 x 32
versions = {
    "16 grey levels -> 256 levels (8 bit)": np.round(real * 255) / 255,
    "32 x 32 -> 8 x 8, antialiased": resize(large, 8, True),
    "32 x 32 -> 8 x 8, not antialiased": resize(large, 8, False),
    "values 0 to 0.5 instead of 0 to 1": real * 0.5,
    "dark on light instead of light on dark": 1 - real,
}
target = reader.features(real)
for name, images in versions.items():
    print(f"  {name:<40}{abs(frechet(reader.features(images), target)):8.2f}")

print("\nFrechet distance of the same image sets under other feature extractors")
random = np.random.default_rng(0)
W, b = random.standard_normal((64, 64)) / 4, random.standard_normal(64)
extractors = {"reader": reader.features}
for seed in (1, 2):
    extractors[f"reader, seed {seed}"] = Reader(pixels[train], labels[train], seed=seed).features
extractors["raw pixels"] = lambda x: x
extractors["random layer"] = lambda x: np.maximum(0, x @ W + b)
sets = candidates()
rows = {name: [frechet(f(images), f(real)) for f in extractors.values()] for name, images in sets.items()}
print(f"{'':<20}" + "".join(f"{name:>16}" for name in extractors))
for name, row in rows.items():
    print(f"  {name:<18}" + "".join(f"{v:16.2f}" for v in row))
table = np.array(list(rows.values()))
print("  rank agreement with the reader (Spearman): " + ", ".join(
    f"{name} {spearmanr(table[:, 0], table[:, j]).statistic:.2f}" for j, name in enumerate(extractors) if j))
