"""Read the hand labels for 120 training pairs: do the two rows tell the same story?

pair_labels.csv holds two row numbers, their Jaccard similarity and the author's label.
Twenty pairs were drawn at random from each band; no test row is involved.
"""
import csv

import numpy as np

from agnews import N_TRAIN, WORK
from sentence_ends import wilson

BANDS = ((0.3, 0.4), (0.4, 0.5), (0.5, 0.6), (0.6, 0.7), (0.7, 0.8), (0.8, 1.01))

with open("pair_labels.csv", newline="") as f:
    labels = [(float(r["jaccard"]), r["same_story"] == "1") for r in csv.DictReader(f)]
pairs = np.load(WORK / "pairs.npz")
inside = (pairs["a"] < N_TRAIN) & (pairs["b"] < N_TRAIN)
j = pairs["j"][inside]

print("Jaccard      pairs in training   same story   95% interval")
rates = []
for low, high in BANDS:
    band = [same for score, same in labels if low <= score < high]
    k, n, size = sum(band), len(band), int(((j >= low) & (j < high)).sum())
    a, b = wilson(k, n)
    rates.append((size, k / n))
    print(f"{low:.1f} to {min(high, 1):.1f}   {size:17,d}   {k:4d} / {n}   {a:.0%} to {b:.0%}")
for first, name in ((0, "0.3"), (2, "0.5")):
    size = sum(s for s, _ in rates[first:])
    same = sum(s * r for s, r in rates[first:])
    print(f"at least {name}: {size:,} pairs, about {same / size:.0%} the same story, weighted by band")
