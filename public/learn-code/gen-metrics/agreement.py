"""Did the generator make what was asked? Scores with and without the requested digit."""
import json

import numpy as np

from metrics_core import HERE, Reader, frechet, inception_score, load_digit_splits, neighbour_scores

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real = reader.features(pixels[held])
saved = np.load(HERE / "samples.npz")
images, asked = saved["copier"] / 255.0, saved["copied labels"].astype(int)

rng = np.random.default_rng(5)
wrong = rng.permutation(540)[:162]                                  # 30% of the requests get another digit
shuffled = asked.copy()
shuffled[wrong] = (asked[wrong] + rng.integers(1, 10, len(wrong))) % 10

print("the same 540 images, delivered for the right requests and for wrong ones")
p, f = reader.probabilities(images), reader.features(images)
for name, request in (("right labels", asked), ("30% wrong labels", shuffled)):
    s = neighbour_scores(real, f)
    print(f"  {name:<18} IS {inception_score(p):.2f}   Frechet {frechet(f, real):.2f}   precision {s['precision']:.3f}   "
          f"recall {s['recall']:.3f}   digit agrees with the request {(p.argmax(1) == request).mean():.3f}")

# classifier-free guidance lesson: 120 samples per scale, 12 for each requested digit. Its network was
# trained on the first 1,500 digits of the same shuffle, so only the last 297 are new to it and to the reader.
order = np.random.default_rng(0).permutation(len(pixels))
fresh = reader.features(pixels[order[1500:]])
print("\nguided digits, 120 per scale, against 297 real digits neither network saw")
print(f"{'scale w':>9}{'agreement':>12}{'IS':>8}{'Frechet':>10}{'precision':>11}{'recall':>9}{'coverage':>10}")
runs = json.loads((HERE.parent / "cfg" / "cfg-digits.json").read_text())
runs = runs.get("runs", runs)
request = np.arange(120) // 12
for scale in ("0", "1", "2", "3", "8"):
    x = np.clip((np.array(runs[scale]["samples"]) + 1) / 2, 0, 1)
    p, f = reader.probabilities(x), reader.features(x)
    s = neighbour_scores(fresh, f)
    print(f"{scale:>9}{(p.argmax(1) == request).mean():12.3f}{inception_score(p):8.2f}{frechet(f, fresh):10.2f}"
          f"{s['precision']:11.3f}{s['recall']:9.3f}{s['coverage']:10.3f}")
draws = [frechet(reader.features(pixels[rng.choice(train, 120, replace=False)]), fresh) for _ in range(50)]
print(f"120 real training digits score a Frechet distance of {np.mean(draws):.2f} on average ({min(draws):.2f} to {max(draws):.2f} in 50 draws)")
