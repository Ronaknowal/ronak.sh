"""The twenty-step example and the drawn clip, scored with the functions in rules.py."""
from itertools import permutations

import numpy as np

from rules import close_gaps, drop_short, event_counts, fits, rates, runs, segment_counts, smooth

score = np.array([.1, .2, .7, .8, .4, .7, .6, .2, .1, .1, .6, .1, .1, .3, .6, .9, .8, .7, .6, .2])
on = score >= 0.5
print("threshold 0.5             ", runs(on))
print("threshold 0.7             ", runs(score >= 0.7))
print("then majority of 3        ", runs(smooth(on, 3)))
print("then majority of 5        ", runs(smooth(on, 5)))
print("close gaps 1, drop under 3", drop_short(close_gaps(runs(on), 1), 3))
print("drop under 3, close gaps 1", close_gaps(drop_short(runs(on), 3), 1))
print("close gaps of up to 3     ", close_gaps(runs(on), 3))

truth = [("motor", 1.0, 6.0), ("knock", 2.3, 3.1), ("alarm", 7.2, 8.4)]
found = [("motor", 1.1, 4.2), ("motor", 4.5, 6.1), ("knock", 2.4, 3.45), ("timer", 7.3, 8.4), ("knock", 8.8, 9.1)]
show = lambda c: " ".join("undefined" if v is None else f"{v:.2f}" for v in rates(c))

s = segment_counts(truth, found, 10)
print("\nscoring segments", s)
print("precision, recall, F1:", show(s))
print("error rate:", round((s["substitutions"] + s["deletions"] + s["insertions"]) / (s["correct"] + s["missed"]), 2))
e = event_counts(truth, found)
print("events", e)
print("precision, recall, F1:", show(e))

# ---------- check the matching against every possible pairing ----------
rng = np.random.default_rng(0)
for _ in range(300):
    make = lambda n: [(["a", "b"][rng.integers(2)], a, a + rng.uniform(0.3, 1.5)) for a in rng.uniform(0, 1.2, n)]
    t, f = make(4), make(5)
    best = max(sum(fits(t[i], f[j]) for i, j in enumerate(order)) for order in permutations(range(5), 4))
    assert event_counts(t, f)["correct"] == best
print("\n300 random lists: the matching equals the best of all pairings")
print("no sound and no detection:", show(event_counts([], [])), "| a detection in silence:", show(event_counts([], found[:1])))
