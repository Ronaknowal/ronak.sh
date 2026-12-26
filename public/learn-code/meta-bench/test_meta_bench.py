"""Tests of the lesson's own programs. Run: python -B test_meta_bench.py      (test_glyphs.py and test_linear_map.py test the shared ones)"""
import hashlib
from math import exp, isclose

import numpy as np

from average_rank import SCORES, average_ranks
from chart_line import answers_needed, best_score, binomial, chance, compare
from charts import CHARTS, altered, same_signs
from glyphs import Hand, make_glyphs

# the shared files are byte for byte those of the shared folder
SHARED = {
    "glyphs.py": "2c467d2e1e27a919219e31aea02ceaa37dc7673fed3e56d351da9e503e6530f1",
    "rivals.py": "82a4d9623052786a1d160a1b0bb0725a198075915177a3c21d6ab2019cdfe10e",
    "exact.py": "8e940d85bd06ecff66809fb2a41848be18ae1f14bce57133745d4a849d2cc184",
    "net.py": "d6cc9133e9966a173927a1e21c977d3d4f0171c1903a49ddbc0ce9d2a1d2332d",
    "linear_map.py": "60a1eb5596ce5a5085b4eff8ec577b604ee7a4a2bf4f3a458e5c83901a8bd792",
    "test_glyphs.py": "ce134a75ba298a5e85e905ec1419da27a58ca9f97fa2f945a486c3efb03ae77b",
    "test_linear_map.py": "731e28990e25c4c36c7873ae09b1d48a9caa81cddb27ef9d8ec7cdcf8faa36d9",
    "reference.npz": "eac444cf57ac13af8bf219413655ee82a211205f3bff58c1dd82cbceb32316f8",
}
for name, wanted in SHARED.items():
    assert hashlib.sha256(open(name, "rb").read()).hexdigest() == wanted, name

# the exact comparison: a case small enough to list, equal readers, and a simulation
ahead, behind, _ = compare(0.5, 0.75, 1)
assert isclose(ahead, 0.375) and isclose(behind, 0.125)
ahead, behind, _ = compare(0.6, 0.6, 40)
assert isclose(ahead, behind) and isclose(sum(binomial(40, 0.6)), 1)
rng = np.random.default_rng(0)
weak, strong = rng.binomial(200, 0.7, 200000), rng.binomial(200, 0.75, 200000)
settled = (strong - weak) / 200 > 1.96 * np.sqrt((weak * (200 - weak) + strong * (200 - strong)) / 200 ** 3)
assert np.allclose(compare(0.7, 0.75, 200), [(strong > weak).mean(), (strong < weak).mean(), settled.mean()], atol=0.004)

# the best score, against a search over all scores with a numerical slope
for ways in (2, 5, 20):
    hardness = np.linspace(-6, 6, 24001)
    p = np.array([chance(0, b, ways) for b in hardness])
    told = np.gradient(p, hardness) ** 2 / (p * (1 - p))
    assert abs(p[told.argmax()] - best_score(ways)) < 0.001
    assert isclose(answers_needed(best_score(ways), ways), 1)
    q = 0.9
    assert isclose(answers_needed(q, ways), told.max() / np.interp(q, p[::-1], told[::-1]), rel_tol=1e-3)
assert isclose(chance(1, 1, 5), 0.6) and isclose(chance(50, 0, 5), 1) and isclose(chance(0, 50, 5), 0.2)

# average rank, by hand, and with a tie
assert average_ranks({k: SCORES[k] for k in "AB"}) == {"A": 4 / 3, "B": 5 / 3}
assert average_ranks(SCORES) == {"A": 2, "B": 5 / 3, "C": 8 / 3, "D": 11 / 3}
assert average_ranks({"A": (5,), "B": (5,), "C": (1,)}) == {"A": 1.5, "B": 1.5, "C": 3}

# the same signs with weaker and stronger habits: what make_glyphs gives by itself
for factor, world in zip((1, 0.5, 1.5), same_signs(3, (1, 0.5, 1.5), scripts=2)):
    assert np.array_equal(world.images, make_glyphs(3, scripts=2, hand=Hand().scaled(factor)).images)

# the altered papers: ink stays between 0 and 1, the negative undoes itself, specks only add ink
pictures = make_glyphs(3, scripts=2).flat()
for chart in CHARTS:
    changed = altered(pictures, chart, np.random.default_rng(1))
    assert changed.shape == pictures.shape and changed.dtype == np.float32 and changed.min() >= 0 and changed.max() <= 1
assert np.allclose(altered(altered(pictures, "negative", rng), "negative", rng), pictures)
specks = altered(pictures, "specks", np.random.default_rng(1))
assert (specks >= pictures).all() and 0.05 < (specks > pictures).mean() < 0.08
print("all tests passed")
