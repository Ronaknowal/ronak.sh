"""Why did more look-ahead not help the window rule? Written after its test scores had been seen; it changes none of them."""
import csv
from collections import Counter

import numpy as np

import nine_sounds as ns
import window_rule as wr
from scoring import CACHE, interval, load, per_voice

number = {name: i for i, name in enumerate(ns.NAMES)}
test, said = load("test"), {}
with open("window_rule.csv") as f:
    for row in csv.DictReader(f):
        if row["way"] == "window rule":
            said.setdefault(int(row["ahead_ms"]), []).append([number[w] for w in row["answer"].split()])

print("t and k in the test part: said 't or k' so many times, written so many times")
truth = Counter(s[2] for _, _, times in test for s in times)
for ahead, answers in said.items():
    wrote = Counter(k for a in answers for k in a)
    print(f"{ahead:4d} ms ahead   said {truth[7] + truth[8]}, written {wrote[7] + wrote[8]}")

print("\ndifference in error rate to 0 ms ahead, in points, same voices, 95% over voices")
wrong = {ahead: per_voice(test, answers) for ahead, answers in said.items()}
for ahead in (20, 40, 80, 160):
    (e, n), (base, _) = wrong[ahead], wrong[0]
    low, high = interval(lambda p: 100 * (e[p] - base[p]).sum(1) / n[p].sum(1), len(e))
    print(f"{ahead:4d} ms ahead   {100 * (e - base).sum() / n.sum():+.1f}  ({low:+.1f} to {high:+.1f})   {(e < base).sum()} voices better, {(e > base).sum()} worse")

print("\nframes of t and k in the development part: what the rule calls them, in %")
bands, W = np.load(CACHE / "bands.npz"), np.load(CACHE / "window_rule.npz")
wr.mean, wr.sd = bands["mean"], bands["sd"]
dev = load("development")
for ahead in (0, 160):
    calls = [Counter(), Counter()]
    for (_, a, times), s in zip(dev, wr.score(dev, W[f"w{ahead}"], ahead)):
        for start, end, name in times:
            if name in (7, 8):
                for m in range(int(np.ceil(100 * start)), int(np.ceil(100 * end))):
                    got = s[m].argmax()
                    calls[m >= 100 * start + 6]["quiet" if got == 0 else "right" if got == name else "another sound"] += 1
    for label, c in zip(("first 60 ms, always quiet", "later, up to the end"), calls):
        print(f"{ahead:4d} ms ahead   {label:26s}" + "   ".join(f"{k} {100 * c[k] / sum(c.values()):.0f}" for k in ("right", "quiet", "another sound")))
