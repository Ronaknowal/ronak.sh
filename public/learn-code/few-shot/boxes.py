"""Many boxes of signs and writers, each with its own cards. Raw pixels, 5 ways, 1 shot.
Run one part: python -B boxes.py <kind> <first> <last>     kinds: boxes, writers, signs
  boxes    seeds 20000 to 20199: new scripts, signs and writers in every box
  writers  20400 to 20404: one set of 160 signs for each seed, 20 groups of 20 new writers
  signs    20500 to 20504: one group of 20 writers for each seed, 20 sets of 160 new signs
Then: python -B boxes_report.py"""
import json
import sys
import numpy as np
from cards import score
from exact import exact_one_shot
from glyphs import disjoint_episodes, make_glyphs, sample_episodes

kind, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
small = np.arange(160)


def summary(s):
    return [float(s.mean()), float(s.std(ddof=1)), len(s)]


rows = []
for seed in range(first, last + 1):
    if kind == "boxes":
        world = make_glyphs(seed, scripts=32)          # its first 8 scripts are the small box
        pixels = world.flat()
        rng = np.random.default_rng([seed, 5])
        rows.append({"seed": seed,
                     "exact": float(exact_one_shot(pixels, small, 20, [5])[0][0]),
                     "usual": summary(score(pixels, sample_episodes(world, rng, small, 600, 5, 1, 15))),
                     "once_160": summary(score(pixels, disjoint_episodes(world, rng, small, 5, 1, 15))),
                     "once_640": summary(score(pixels, disjoint_episodes(world, rng, np.arange(640), 5, 1, 15)))})
    elif kind == "writers":
        images = make_glyphs(seed, scripts=8, writers=400).images
        for group in range(20):
            part = images[:, group * 20:(group + 1) * 20].reshape(-1, 400).astype(np.float32) / 255
            rows.append({"seed": seed, "group": group, "exact": float(exact_one_shot(part, small, 20, [5])[0][0])})
    elif kind == "signs":
        for group in range(20):
            world = make_glyphs(seed * 100 + group, scripts=8, writer_seed=seed)
            rows.append({"seed": seed, "group": group, "exact": float(exact_one_shot(world.flat(), small, 20, [5])[0][0])})
    print(rows[-1], flush=True)
json.dump(rows, open(f"runs/{kind}-{first}-{last}.json", "w"))
