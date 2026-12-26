"""Settings, chosen on the validation signs of world 0 only. Run: python -B tune.py <rate>   or   python -B tune.py penalty"""
import sys
import numpy as np
import torch
from cards import score
from glyphs import make_glyphs, sample_episodes, split_signs
from rules import SETTINGS, describe, fitted

torch.set_num_threads(1)
world = make_glyphs(0)
signs = split_signs(world)["val"]
cards = {n: sample_episodes(world, np.random.default_rng([0, i]), signs, 300, *s, 15) for i, (n, s) in enumerate(SETTINGS.items())}
if sys.argv[1] == "penalty":
    for name, table in describe(world, 0).items():
        print(name, {c: round(float(fitted(table, cards["5 ways, 5 shots"], c)[:].mean()), 4) for c in (0.0001, 0.001, 0.01, 0.1, 1, 10, 100, 1000)}, flush=True)
else:
    table = describe(world, 0, rate=float(sys.argv[1]))["trained encoder"]
    print("rate", sys.argv[1], {n: round(float(score(table, c).mean()), 4) for n, c in cards.items()})
