"""How the number of images changes a Frechet distance and a KID, and how to extrapolate."""
import json
from pathlib import Path

import numpy as np

from metrics_core import HERE, Reader, frechet, kid, load_digit_splits

pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
real = reader.features(pixels[held])
saved = np.load(HERE / "samples.npz")
pools = {"latent diffusion": reader.features(saved["latent diffusion"] / 255.0), "VAE": reader.features(saved["VAE"] / 255.0),
         "drops 8 and 9": reader.features(pixels[train[labels[train] < 8]])}
rng = np.random.default_rng(0)
sizes, repeats = (50, 100, 200, 300, 400, 540, 700, 1000), 10

print("Frechet distance to the 540 held-out digits, mean of ten draws of n images (lowest to highest)")
print(f"{'n':>6}" + "".join(f"{name:>28}" for name in pools))
table = {name: [] for name in pools}
for n in sizes:
    cells = []
    for name, pool in pools.items():
        fd = [frechet(pool[rng.choice(len(pool), n, replace=False)], real) for _ in range(repeats)]
        table[name].append([float(np.mean(fd)), min(fd), max(fd)])
        cells.append(f"{np.mean(fd):.2f} ({min(fd):.2f}-{max(fd):.2f})")
    print(f"{n:6d}" + "".join(f"{c:>28}" for c in cells))

print("\nstraight line in 1/n through the means at n = 200 to 1,000; its value at 1/n = 0")
lines = {}
for name in pools:
    x = np.array([1 / n for n in sizes[2:]])
    y = np.array([row[0] for row in table[name][2:]])
    slope, end = np.polyfit(x, y, 1)
    lines[name] = [float(end), float(slope)]
    check = f"   all 6,000 images: {frechet(pools[name], real):.2f}" if len(pools[name]) == 6000 else ""
    print(f"  {name:<18} {end:5.2f} + {slope:4.0f} / n{check}")

print("\nKID (x 1000) of the same sets, mean of ten draws, with the spread (sd) of one draw")
for n in (50, 100, 200, 540, 1000):
    row = []
    for pool in pools.values():
        v = [1000 * kid(pool[rng.choice(len(pool), n, replace=False)], real) for _ in range(repeats)]
        row.append(f"{np.mean(v):.0f} (sd {np.std(v, ddof=1):.0f})")
    print(f"{n:6d}" + "".join(f"{c:>28}" for c in row))

print("\n24 images each: what four diffusion lessons saved, against the same 540 held-out digits")
folder = HERE.parent
load = lambda path: json.loads((folder / path).read_text(encoding="utf-8"))
few = {"DDPM, 1,000 steps": load("ddpm/digits-samples.json")["clipped"], "DDIM, 100 steps": load("ddim/ddim-digits.json")["runs"]["100-0"],
       "flow matching, 100 steps": load("flow-matching/digits-fm-samples.json")["1-rectified"]["100"],
       "consistency, 1 step": load("consistency/cd-digits.json")["cd-1"]}
for name, run in few.items():
    images = np.clip((np.array(run["samples"]) + 1) / 2, 0, 1)
    print(f"  {name:<26}{frechet(reader.features(images), real):6.2f}")
real24 = [frechet(reader.features(pixels[rng.choice(train, 24, replace=False)]), real) for _ in range(200)]
print(f"  24 real training images: {np.mean(real24):.2f} on average, 95% of 200 draws between {np.quantile(real24, 0.025):.2f} and {np.quantile(real24, 0.975):.2f}")

Path(HERE / "sample-count.json").write_text(json.dumps({"sizes": sizes, "table": table, "lines": lines}, separators=(",", ":"),
                                                       default=float))
