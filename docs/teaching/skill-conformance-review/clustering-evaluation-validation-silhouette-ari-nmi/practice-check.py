"""Practice check for clustering-evaluation-validation-silhouette-ari-nmi.

1. Recomputes every number in the rewritten practice tasks (P1, P2, P3, P5, P9, P10,
   P12-P17) with Python and scikit-learn/SciPy.
2. Optionally scans the rendered lesson body (practice sections removed) and the public
   program outputs for each task's setup and answer phrases, and enumerates the reachable
   lab states that could print a matching value.

Usage: python -B practice-check.py [body-text.txt]
"""
import sys
from math import comb, log2, sqrt
from pathlib import Path
import numpy as np
from sklearn.metrics import (rand_score, adjusted_rand_score, mutual_info_score,
                             normalized_mutual_info_score, adjusted_mutual_info_score,
                             silhouette_samples)
from scipy.cluster.hierarchy import linkage, cophenet
from scipy.spatial.distance import pdist

close = lambda a, b, t=5e-4: abs(a - b) < t


def emi_bits(rows, cols):
    n = sum(rows); total = 0.0
    for a in rows:
        for b in cols:
            for r in range(max(1, a + b - n), min(a, b) + 1):
                total += comb(a, r) * comb(n - a, b - r) / comb(n, b) * (r / n) * log2(n * r / (a * b))
    return total

# P1
a, mR, mS = 3, (1 + 10 + 13) / 3, (3 + 5) / 2
assert (a, mR, mS) == (3, 8, 4) and (min(mR, mS) - a) / max(a, min(mR, mS)) == .25
assert close((1 - a) / a, -.67, 4e-3)
# P2
u = [0] * 6 + [1] * 6; v = [0, 0, 1, 1, 2, 2] * 2
assert close(rand_score(u, v), 5 / 11) and close(adjusted_rand_score(u, v), -4 / 29)
assert mutual_info_score(u, v) < 1e-12 and normalized_mutual_info_score(u, v) < 1e-12
e = emi_bits([6, 6], [4, 4, 4]); assert close(e, .152108, 1e-6)
assert close(adjusted_mutual_info_score(u, v), -.1334) and close((0 - e) / ((1 + log2(3)) / 2 - e), -.1334)
# P3
u3 = [0] * 4 + [1] * 4 + [2] * 4; v3 = list(range(12))
assert close(normalized_mutual_info_score(u3, v3), .613) and adjusted_rand_score(u3, v3) == 0
assert abs(adjusted_mutual_info_score(u3, v3)) < 1e-9
# P5: 260/400 = 65%
assert 260 / 400 == .65
# P9
U9 = [0] * 8 + [1] * 4 + [2] * 4; V9 = [0] * 4 + [1] * 4 + [2] * 2 + [3] * 2 + [4] * 2 + [5] * 2
assert close(mutual_info_score(U9, V9) / np.log(2), 1.5, 1e-9)
assert close(normalized_mutual_info_score(U9, V9), .75)
assert close(1.5 / sqrt(1.5 * 2.5), .775) and 1.5 / 2.5 == .6
# P10
c = lambda r: (r / 8) * log2(8 * r / 15)
assert close(c(1), -.1134) and close(c(3), .2543) and close(c(2), .0233)
cell = sum(comb(5, r) * comb(3, 3 - r) / 56 * (c(r) if r else 0) for r in range(4))
assert close(cell, .0275) and close(emi_bits([5, 3], [3, 5]), .1234)
uu = [0] * 5 + [1] * 3; vv = [0, 1, 1, 1, 1, 0, 0, 1]
assert close(mutual_info_score(uu, vv) / np.log(2), .1589)
# P12
assert sqrt(25 + 144) == 13 and close(sqrt((5 / 5) ** 2 + (12 / 6) ** 2), 2.236)
# P13: 3 of 4 jointly observed; 3 of 6 if absences counted
# P14
assert close(silhouette_samples(np.array([0, 2, 3, 8, 9, 12.])[:, None], [0, 0, 0, 1, 1, 1])[2], .7, 1e-12)
assert close(silhouette_samples(np.array([0, 3, 9, 12.])[:, None], [0, 0, 1, 1])[1], .6, 1e-12)
# P15
gap = [.05, .20, .55, .60, .58]; s = [.02, .04, .05, .06, .03]
first = next(k for k in range(4) if gap[k] >= gap[k + 1] - s[k + 1] - 1e-12) + 1
assert first == 3 and int(np.argmax(gap)) + 1 == 4
# P16
d = pdist(np.array([0, 1, 3, 7.])[:, None]); corr, coph = cophenet(linkage(d, 'single'), d)
assert d.tolist() == [1, 3, 7, 2, 6, 4] and coph.tolist() == [1, 2, 4, 2, 4, 4] and close(corr, .8985)
assert close(83 / sqrt(161 * 53), corr, 1e-12)
print('practice numbers: all recomputed')

PHRASES = {
    'P1': ['1, 10 and 13', '1,10,13', '3 and 5', 's = .25', '.25 '],
    'P2': ['6 / 6', 'three bins of four', '5/11', '−4/29', '.152108', '−.1334', '.1379'],
    'P3': ['three reference groups of four', 'log₂12', '.613', '3 of the 12'],
    'P5': ['400 rows', '260', '.38', '.61', '65%'],
    'P9': ['8, 4 and 4', '4, 4, 2, 2, 2, 2', 'H(U) = 1.5', '2.5', '.775', '.75;'],
    'P10': ['seed packets', 'a = 5', '8r/15', '.1134', '.2543', '.1589', '.0275', '.1234'],
    'P12': ['(5, 12)', '25 and 36', '√5', '2.236'],
    'P13': ['Six runs', '3/4', 'support 4'],
    'P14': ['km 0, 2 and 3', '{0, 3, 9, 12}', '20/3', 's = .7', '.6.'],
    'P15': ['.05, .20, .55, .60, .58', '.02, .04, .05, .06, .03', '.54', 'choose 3'],
    'P16': ['0, 1, 3 and 7', '[1, 3, 7, 2, 6, 4]', '[1, 2, 4, 2, 4, 4]', '.8985', '83/'],
    'P17': ['.581750, .614520', 'whitened two-PC fits with 2 groups'],
}
if len(sys.argv) > 1:
    body = Path(sys.argv[1]).read_text(encoding='utf-8')
    outputs = '\n'.join(p.read_text(encoding='utf-8') for p in Path(__file__).resolve().parents[4].joinpath(
        'public/learn-code/clustering-evaluation-validation-silhouette-ari-nmi').glob('*.txt'))
    hits = {k: [p for p in v if p in body or p in outputs] for k, v in PHRASES.items()}
    for k, v in hits.items():
        print(k, 'phrases also outside practice:', v if v else 'none')
# Reachable lab states that print a/b/s for C (L1b: C in [-20, 20] step .25; L1c: doublings)
hit = []
for i in range(-80, 81):
    x = i / 4; coords = np.array([0, 1, x, 7, 8, 9.])[:, None]
    a = (abs(x) + abs(x - 1)) / 2; b = (abs(x - 7) + abs(x - 8) + abs(x - 9)) / 3
    if (a, b) in [(3, 4), (2, 20 / 3), (3, 7.5)]: hit.append(x)
print('L1b states matching a P1/P14 setup:', hit or 'none')
