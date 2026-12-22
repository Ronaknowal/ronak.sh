"""The Inception Score of every image set, and how it moves with the number of images."""
import numpy as np

from metrics_core import Reader, candidates, inception_score, load_digit_splits

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
sets = {"held-out digits": pixels[held], **candidates()}

print(f"{'540 images each':<18}{'IS':>7}{'mean surest p':>15}{'digits read (0 to 9)':>26}")
for name, images in sets.items():
    p = reader.probabilities(images)
    counts = np.bincount(p.argmax(1), minlength=10)
    print(f"{name:<18}{inception_score(p):7.2f}{p.max(1).mean():15.3f}   {' '.join(f'{c:3d}' for c in counts)}")

print("\nthe same generator scored with n images (mean of 20 draws from 6,000 latent diffusion samples)")
p = reader.probabilities(np.load("samples.npz")["latent diffusion"] / 255.0)
rng = np.random.default_rng(0)
for n in (25, 50, 100, 540, 5000):
    scores = [inception_score(p[rng.choice(len(p), n, replace=False)]) for _ in range(20)]
    print(f"  n = {n:4d}: {np.mean(scores):.2f}")
