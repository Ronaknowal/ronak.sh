"""Accuracy against the number of ways: the mean over EVERY card, and dealt cards as a check.
Run: python -B ways.py [world]"""
import json
import sys
import numpy as np
from cards import score
from exact import count_ties, exact_one_shot
from glyphs import make_glyphs, split_signs, sample_episodes

seed = int(sys.argv[1]) if len(sys.argv) > 1 else 203
world = make_glyphs(seed)
test = split_signs(world)["test"]
pixels = world.flat()
ways = list(range(2, 21))
exact, _ = exact_one_shot(pixels, test, 20, ways)
print(f"world {seed}, raw pixels, 1 shot, 160 test signs")
print("ways  exact   2,000 dealt cards   inside 99% interval   if every rival were a new coin")
dealt = {}
for way in (2, 5, 10, 20):
    s = score(pixels, sample_episodes(world, np.random.default_rng(seed + way), test, 2000, way, 1, 15))
    error = s.std(ddof=1) / np.sqrt(len(s))
    e = exact[way - 2]
    dealt[way] = [s.mean(), error]
    print(f"{way:4d}  {e:.4f}  {s.mean():.4f} +/- {2.576 * error:.4f}   {str(abs(s.mean() - e) < 2.576 * error):20s}  {exact[0] ** (way - 1):.4f}")
ties, total = count_ties(world.images.reshape(-1, 400), test, 20)
print(f"exact ties: {ties} of {total} comparisons")
json.dump({"world": seed, "exact": exact.round(6).tolist(), "dealt": dealt, "ties": ties, "comparisons": total}, open(f"runs/ways-{seed}.json", "w"))
