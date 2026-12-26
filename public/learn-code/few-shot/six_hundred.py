"""Six hundred cards from one box: the spread, the interval, and two rules on the same cards.
Run: python -B six_hundred.py [world]"""
import json
import sys
import numpy as np
import torch
from scipy.stats import binom
from cards import score
from glyphs import make_glyphs, split_signs, sample_episodes
from net import feats, make_encoder

torch.set_num_threads(1)
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 203
world = make_glyphs(seed)
test = split_signs(world)["test"]
tables = {"pixels": world.flat(), "untrained": feats(make_encoder(seed), world.flat())}


def half(x):
    return 1.96 * x.std(ddof=1) / np.sqrt(len(x))


first = sample_episodes(world, np.random.default_rng(seed), test, 600, 5, 1, 15)
other = sample_episodes(world, np.random.default_rng(seed + 100000), test, 600, 5, 1, 15)
scores = {name: score(table, first) for name, table in tables.items()}
a, b = scores["pixels"], scores["untrained"]
ranked = np.sort(a)
print(f"world {seed}, 160 test signs, 5 ways, 1 shot, 15 queries of each sign, 600 cards")
print(f"raw pixels, nearest example: mean {a.mean():.4f}, spread {a.std(ddof=1):.4f}, interval +/- {half(a):.4f}")
print(f"  lowest {ranked[0]:.3f}, 30th from below {ranked[29]:.3f}, 30th from above {ranked[570]:.3f}, highest {ranked[-1]:.3f}")
low, up = binom.ppf([0.025, 0.975], 75, 0.2)
print(f"guessing: middle 95% of cards between {low:.0f} and {up:.0f} of 75, {low / 75:.3f} to {up / 75:.3f}; "
      f"{(a <= up / 75).sum()} of 600 cards are not above that range")
print(f"untrained encoder:           mean {b.mean():.4f}, spread {b.std(ddof=1):.4f}, interval +/- {half(b):.4f}")
d = b - a
print(f"same cards:     difference {d.mean():+.4f} +/- {half(d):.4f}, correlation {np.corrcoef(a, b)[0, 1]:.2f}, "
      f"untrained ahead on {(d > 0).sum()}, level on {(d == 0).sum()}, behind on {(d < 0).sum()}")
c = score(tables["untrained"], other)
print(f"separate cards: difference {c.mean() - a.mean():+.4f} +/- {np.hypot(half(a), half(c)):.4f}")
json.dump({"world": seed, "pixels": np.round(a * 75).astype(int).tolist(), "untrained": np.round(b * 75).astype(int).tolist(),
           "untrained_other_cards": np.round(c * 75).astype(int).tolist()}, open(f"runs/six-hundred-{seed}.json", "w"))
