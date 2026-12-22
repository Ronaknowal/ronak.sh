"""Memorisation check: is a sample closer to the training set than a new real image would be?"""
import json

import numpy as np

from metrics_core import HERE, Reader, blur, candidates, frechet, load_digit_splits, nearest

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
bank, real = pixels[train], reader.features(pixels[held])
sets = {"held-out digits": pixels[held], **{k: candidates()[k] for k in ("copier", "latent diffusion", "VAE")}}


def move_right(images):
    out = np.zeros((len(images), 8, 8))
    out[:, :, 1:] = images.reshape(-1, 8, 8)[:, :, :-1]
    return out.reshape(-1, 64)


sets["copier, blurred"] = candidates()["blurs"]
sets["copier, moved 1 px"] = move_right(sets["copier"])
mixed = sets["latent diffusion"].copy()
mixed[:54] = sets["copier"][:54]
sets["10% copies in LDM"] = mixed

baseline, _ = nearest(pixels[held], bank)
line = np.quantile(baseline, 0.05)
print(f"distance (RMS grey level) from a held-out digit to its nearest training digit: median {np.median(baseline):.3f}, "
      f"5th percentile {line:.3f}")
banks = [bank, np.concatenate([bank, move_right(bank)]), np.concatenate([bank, move_right(bank), blur(bank)])]
print(f"\n{'540 images each':<20}{'median':>8}{'exact':>8}{'Frechet':>9}   share below the 5% line, searching")
print(f"{'':<45}{'training':>12}{'+ moved':>10}{'+ blurred':>12}")
out = {"line": float(line), "sets": {}}
lines = [np.quantile(nearest(pixels[held], b)[0], 0.05) for b in banks]
for name, images in sets.items():
    d, i = nearest(images, bank)
    exact = (d < 0.003).mean()                       # closer than 8-bit rounding
    print(f"{name:<20}{np.median(d):8.3f}{exact:8.3f}{abs(frechet(reader.features(images), real)):9.2f}"
          + "".join(f"{(nearest(images, b)[0] < v).mean():{w}.3f}" for b, v, w in zip(banks, lines, (12, 10, 12))))
    order = np.argsort(d)[[0, 5, 27, 135, 270, 539]]  # from the closest pair to the farthest
    out["sets"][name] = {"below": float((d < line).mean()), "median": float(np.median(d)),
                         "hist": np.histogram(d, bins=np.linspace(0, 0.48, 25))[0].tolist(),
                         "pairs": [{"d": round(float(d[j]), 4), "image": np.round(images[j], 2).tolist(),
                                    "near": np.round(bank[i[j]], 2).tolist()} for j in order]}

rng = np.random.default_rng(0)
samples = [pixels[rng.choice(train, 540, replace=False)] for _ in range(50)]
near = lambda images, b: (nearest(images, b)[0] < line).mean()
print("\nVAE images closer than the line to 540 blurred digits")
print(f"  training digits, mean of 50 draws {np.mean([near(sets['VAE'], blur(s)) for s in samples]):.3f}; "
      f"held-out digits, which it never saw {near(sets['VAE'], blur(pixels[held])):.3f}")
(HERE / "copies.json").write_text(json.dumps(out, separators=(",", ":")))
