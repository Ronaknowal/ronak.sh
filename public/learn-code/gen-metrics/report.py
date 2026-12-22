"""Every score for every image set, with the spread a real image set of the same size shows."""
import json

import numpy as np

from metrics_core import HERE, Reader, candidates, frechet, inception_score, kid, load_digit_splits, nearest, neighbour_scores

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real = reader.features(pixels[held])
line = np.quantile(nearest(pixels[held], pixels[train])[0], 0.05)
rng = np.random.default_rng(11)


def scores(images):
    f, s = reader.features(images), None
    s = neighbour_scores(real, f)
    return [inception_score(reader.probabilities(images)), frechet(f, real), 1000 * kid(f, real),
            s["precision"], s["recall"], s["density"], s["coverage"], (nearest(images, pixels[train])[0] < line).mean()]


names = ["IS", "Frechet", "KID x1000", "precision", "recall", "density", "coverage", "near-copies"]
draws = np.array([scores(pixels[rng.choice(train, 540, replace=False)]) for _ in range(400)])
print("540 images per row; reference: 540 held-out digits; reader features; k = 5; range: 400 draws of 540 real training digits")
print(f"{'':<18}" + "".join(f"{n:>12}" for n in names))
digits = (2, 2, 0, 3, 3, 3, 3, 3)
for label, q in (("real, lowest", draws.min(0)), ("real, highest", draws.max(0))):
    print(f"{label:<18}" + "".join(f"{v:12.{d}f}" if n != "near-copies" else f"{'-':>12}" for v, d, n in zip(q, digits, names)))
rows = {"held-out range": [draws.min(0).tolist(), draws.max(0).tolist()]}
for name, images in candidates().items():
    rows[name] = [float(v) for v in scores(images)]
    print(f"{name:<18}" + "".join(f"{v:12.{d}f}" for v, d in zip(rows[name], digits)))

show = {"real digits": pixels[held], **candidates()}
pick = {name: np.random.default_rng(1).choice(540, 8, replace=False) for name in show}
changed = np.abs(show["noise in 10%"] - show["copier"]).max(1) > 0.1
pick["noise in 10%"][3] = np.flatnonzero(changed)[0]        # make sure the row shows one of its noise images
gallery = {name: np.round(x[pick[name]], 2).tolist() for name, x in show.items()}
(HERE / "report.json").write_text(json.dumps({"names": names, "rows": rows, "gallery": gallery}, separators=(",", ":")))
