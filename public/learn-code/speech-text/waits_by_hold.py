"""A second look at the waits. Written after the scores had been seen; it changes none of them.

1 look-ahead at every hold time   2 which sounds the networks get wrong   3 the window rule with a lower score for quiet
"""
import csv

import numpy as np

import nine_sounds as ns
import window_rule as wr
from scoring import CACHE, interval, load, per_voice, rate

STOPS = (7, 8)                                                     # t and k
number = {name: i for i, name in enumerate(ns.NAMES)}


def table(name):
    with open(name) as f:
        return list(csv.DictReader(f))


def changes(true, said):
    """[(true name or 0, written name or 0)] for every error, with the fewest changes."""
    d = np.zeros((len(true) + 1, len(said) + 1), int)
    d[:, 0], d[0] = range(len(true) + 1), range(len(said) + 1)
    for i, a in enumerate(true, 1):
        for j, b in enumerate(said, 1):
            d[i, j] = min(d[i - 1, j - 1] + (a != b), d[i - 1, j] + 1, d[i, j - 1] + 1)
    i, j, out = len(true), len(said), []
    while i or j:
        if i and j and d[i, j] == d[i - 1, j - 1] + (true[i - 1] != said[j - 1]):
            i, j = i - 1, j - 1
            if true[i] != said[j]:
                out.append((true[i], said[j]))
        elif i and d[i, j] == d[i - 1, j] + 1:
            i -= 1
            out.append((true[i], 0))
        else:
            j -= 1
            out.append((0, said[j]))
    return out


dev, test = load("development"), load("test")
bands, W = np.load(CACHE / "bands.npz"), np.load(CACHE / "window_rule.npz")
wr.mean, wr.sd = bands["mean"], bands["sd"]
scores = {a: wr.score(test, W[f"w{a}"], a) for a in wr.AHEAD}
wrong = {(a, h): per_voice(test, wr.only(wr.answers(scores[a], h))) for a in wr.AHEAD for h in wr.HOLD}

print("1  window rule, change in points when it looks ahead, against 0 ms ahead with the same hold time")
print("   hold    at 0 ms     20 ms    40 ms    80 ms   160 ms")
for h in wr.HOLD:
    base, n = wrong[0, h]
    print(f"   {h}      {100 * base.sum() / n.sum():5.1f} %  " + "".join(f"{round(100 * (wrong[a, h][0] - base).sum() / n.sum(), 1) + 0.:+9.1f}" for a in wr.AHEAD[1:]))
for h in (1, 2):
    (base, n), (e, _) = wrong[0, h], wrong[20, h]
    low, high = interval(lambda p: 100 * (e[p] - base[p]).sum(1) / n[p].sum(1), len(e))
    print(f"   hold {h}, 20 ms against 0:  {100 * (e - base).sum() / n.sum():+.1f}, 95% over voices {low:+.1f} to {high:+.1f};  {(e < base).sum()} voices better, {(e > base).sum()} worse")

print("\n2  errors in which t or k was said or written, three runs together")
for arm in ("times-one-way", "order-one-way", "order-whole"):
    errors = [c for r in table("score_namers.csv") if r["arm"] == arm
              for c in changes([s[2] for s in test[int(r["test_clip"])][2]], [number[w] for w in r["answer"].split()])]
    print(f"   {arm:14s} {sum(a in STOPS or b in STOPS for a, b in errors)} of {len(errors)}")

print("\n3  window rule: a fixed number taken off the score for quiet")
less = np.arange(0, 1.01, .05)
lowered = lambda all_scores, c: [s - c * np.eye(10)[0] for s in all_scores]
for a in wr.AHEAD:
    on_dev = wr.score(dev, W[f"w{a}"], a)
    tried = {(c, h): rate(dev, wr.only(wr.answers(lowered(on_dev, c), h))) for c in less for h in wr.HOLD}
    c, h = min(tried, key=tried.get)
    print(f"   {a:3d} ms ahead   taken off {c:.2f}, hold {h}, dev {tried[c, h]:.1f} %   test {rate(test, wr.only(wr.answers(lowered(scores[a], c), h))):.1f} %")
