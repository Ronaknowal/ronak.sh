"""Tests of the lesson's own programs. Run: python -B test_few_shot.py      (test_glyphs.py tests the shared ones)"""
import hashlib
import itertools
from math import comb
import numpy as np
from cards import class_distances, losing_rivals, score, score_all_ways
from exact import exact_one_shot
from glyphs import make_glyphs, sample_episodes, split_signs
from leaky_sampler import deal, repeated
from rivals import nearest_mean_accuracy
from spread_parts import parts

# the shared files are byte for byte those of the shared folder
SHARED = {
    "glyphs.py": "2c467d2e1e27a919219e31aea02ceaa37dc7673fed3e56d351da9e503e6530f1",
    "rivals.py": "82a4d9623052786a1d160a1b0bb0725a198075915177a3c21d6ab2019cdfe10e",
    "exact.py": "8e940d85bd06ecff66809fb2a41848be18ae1f14bce57133745d4a849d2cc184",
    "net.py": "d6cc9133e9966a173927a1e21c977d3d4f0171c1903a49ddbc0ce9d2a1d2332d",
    "test_glyphs.py": "ce134a75ba298a5e85e905ec1419da27a58ca9f97fa2f945a486c3efb03ae77b",
    "linear_map.py": "60a1eb5596ce5a5085b4eff8ec577b604ee7a4a2bf4f3a458e5c83901a8bd792",
    "test_linear_map.py": "731e28990e25c4c36c7873ae09b1d48a9caa81cddb27ef9d8ec7cdcf8faa36d9",
    "reference.npz": "eac444cf57ac13af8bf219413655ee82a211205f3bff58c1dd82cbceb32316f8",
}
for name, wanted in SHARED.items():
    assert hashlib.sha256(open(name, "rb").read()).hexdigest() == wanted, name

world = make_glyphs(5, scripts=4)
pixels, signs = world.flat(), np.arange(80)
cards = sample_episodes(world, np.random.default_rng(0), signs, 60, 6, 3, 5)
assert np.allclose(score(pixels, cards), nearest_mean_accuracy(pixels, cards))

# leaving signs off the card, against listing every smaller card
for rule in ("mean", "nearest"):
    quick = score_all_ways(pixels, cards, rule)
    for t in range(6):
        d = class_distances(pixels, cards.support[t], cards.query[t], rule)
        for way in range(2, 7):
            hits = [(d[n, q, n] < min(d[n, q, m] for m in rest)) for n in range(6) for q in range(5)
                    for rest in itertools.combinations([m for m in range(6) if m != n], way - 1)]
            assert np.isclose(np.mean(hits), quick[t, way - 2])

# the hand rule: two kinds of rival are lost or won independently only when the query is held fixed
u = np.array([0.9, 0.6, 0.3])
assert np.isclose((u ** 4).mean(), 0.2646) and np.isclose(u.mean() ** 4, 0.1296)

# the variance parts, on made-up cards whose parts are known
rng = np.random.default_rng(1)
sets, deals, left = 3000, 20, 99
p = np.clip(0.5 + 0.06 * rng.normal(size=(sets, 1, 1)) + 0.08 * rng.normal(size=(sets, deals, 1)) + np.zeros(5), 0, 1)
seen = rng.binomial(left, p) / left
v = parts(seen.mean(2), (seen * (1 - seen)).mean(2), 1)
assert abs(v[0] - 0.0036) < 0.0004 and abs(v[1] - 0.0064) < 0.0004 and abs(v[2] - (0.25 - 0.01) / 5) < 0.001
one = rng.binomial(15, p[:, 0]).mean(1) / 15                      # new cards with 15 queries of each class
assert abs(one.var() - (v[0] + v[1] + v[2] / 15)) < 0.0012

# averaging K examples (deeper part of section 6): mean and variance of the difference of the two squared distances
numbers, apart = 30, 4.0
for shot in (1, 2, 5):
    x = rng.normal(size=(200000, numbers))
    a, b = rng.normal(size=(2, 200000, numbers)) / np.sqrt(shot)
    b[:, 0] += apart
    gap = ((x - b) ** 2).sum(1) - ((x - a) ** 2).sum(1)
    formula = 4 * apart ** 2 * (1 + 1 / shot) + 8 * numbers / shot + 4 * numbers / shot ** 2
    assert abs(gap.mean() - apart ** 2) < 0.2 and abs(gap.var() / formula - 1) < 0.02

for repaired in (False, True):
    dealt = deal(world, np.random.default_rng(2), signs, 400, 5, 5, 15, repaired)
    assert abs(repeated(dealt) - (0 if repaired else 0.25)) < 0.02
print("all checks passed")
