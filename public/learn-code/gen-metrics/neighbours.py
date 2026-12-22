"""Precision, recall, density and coverage: a case small enough to count, then the image sets."""
import numpy as np

from metrics_core import Reader, candidates, distances, load_digit_splits, neighbour_scores

real = np.array([[0, 0], [1, 0], [0, 1], [1, 1], [5, 1]], float)       # the last one is an outlier
fake = np.array([[0.5, 0.5], [0.4, 0.6], [3, 1], [3, 2.5]], float)
radius = np.sort(distances(real, real), axis=1)[:, 1]
print("five real and four generated points, k = 1")
print("  radius of each real ball:", " ".join(f"{r:.2f}" for r in radius))
print("  real balls around each generated point:", (distances(real, fake) <= radius[:, None]).sum(0))
print("  ", {name: round(v, 3) for name, v in neighbour_scores(real, fake, k=1).items()})

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real = reader.features(pixels[held])
for k in (5, 3):
    print(f"\n540 images against 540 held-out digits, k = {k}")
    print(f"{'':<20}precision  recall  density  coverage")
    for name, images in candidates().items():
        s = neighbour_scores(real, reader.features(images), k)
        print(f"  {name:<18}{s['precision']:8.3f}{s['recall']:9.3f}{s['density']:9.3f}{s['coverage']:9.3f}")
