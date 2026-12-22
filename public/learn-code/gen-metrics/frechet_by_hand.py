"""The Frechet distance: two small cases by hand, a case it cannot see, and the image sets."""
import numpy as np

from metrics_core import Reader, candidates, frechet, frechet_gaussians, inception_score, kid, load_digit_splits


def line(name, m1, C1, m2, C2):
    mean, cov = frechet_gaussians(np.array(m1, float), np.array(C1, float), np.array(m2, float), np.array(C2, float))
    print(f"{name:<44} mean part {mean:6.3f}   covariance part {cov:6.3f}   distance {mean + cov:6.3f}")


print("two Gaussians, written down directly")
line("one feature: N(2, 1) and N(5, 9)", [2], [[1]], [5], [[9]])
line("two features, correlation 0.8 and -0.8", [0, 0], [[1, 0.8], [0.8, 1]], [0, 0], [[1, -0.8], [-0.8, 1]])

print("\none feature with equal mean and variance but another shape: 2,000 draws each")
rng = np.random.default_rng(0)
hump = rng.standard_normal((2000, 1))
two = np.where(rng.random((2000, 1)) < 0.5, -1, 1) * 0.95 + np.sqrt(1 - 0.95 ** 2) * rng.standard_normal((2000, 1))
other = rng.standard_normal((2000, 1))
gauss_kernel = lambda x, y: np.exp(-((x - y.T) ** 2) / (2 * 0.5 ** 2))


def mmd(a, b):
    """Unbiased squared MMD with a Gaussian kernel of width 0.5."""
    n = len(a)
    aa, bb = gauss_kernel(a, a), gauss_kernel(b, b)
    return ((aa.sum() - n) + (bb.sum() - n)) / (n * (n - 1)) - 2 * gauss_kernel(a, b).mean()


for name, x in (("one hump against one hump", other), ("one hump against two humps", two)):
    d = (hump.mean() - x.mean()) ** 2 + (hump.std() - x.std()) ** 2
    print(f"  {name:<28} Frechet {d:.4f}   KID kernel {kid(hump, x):7.4f}   Gaussian kernel {mmd(hump, x):7.4f}")

print("\n540 images each against the 540 held-out digits, 64 features of the reader")
pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real = reader.features(pixels[held])
for name, images in candidates().items():
    print(f"  {name:<18}{frechet(reader.features(images), real):7.2f}   (Inception Score {inception_score(reader.probabilities(images)):.2f})")
