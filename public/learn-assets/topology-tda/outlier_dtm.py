"""One far outlier: plain Rips versus a distance-to-measure (DTM) Rips filtration.
Install: python -m pip install numpy==2.3.5 gudhi==3.13.0
Run: python outlier_dtm.py
Both filtrations use GUDHI's doubled convention, so ordinary Rips values are diameters.
"""
import math

import numpy as np
import gudhi
from gudhi.dtm_rips_complex import DTMRipsComplex

SQUARE = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
WITH_OUTLIER = SQUARE + [(11, 0)]


def bars(simplex_tree):
    """H0/H1 bars over F2 with zero-length bars removed, as {dimension: [(b, d), ...]}."""
    simplex_tree.compute_persistence(homology_coeff_field=2, min_persistence=0)
    return {k: sorted(tuple(map(float, bar)) for bar in simplex_tree.persistence_intervals_in_dimension(k)
                      if bar[1] > bar[0]) for k in (0, 1)}


def rips(points):
    return bars(gudhi.RipsComplex(points=points).create_simplex_tree(max_dimension=2))


def dtm_rips(points, k):
    # k counts the point itself: k = 1 reproduces ordinary Rips.
    return bars(DTMRipsComplex(points=points, k=k).create_simplex_tree(max_dimension=2))


def fmt(intervals):
    return ", ".join(f"[{b:.6g}, {'inf' if math.isinf(d) else f'{d:.6g}'})" for b, d in intervals) or "none"


plain_square, plain_outlier = rips(SQUARE), rips(WITH_OUTLIER)
print("Rips, square:          H0", fmt(plain_square[0]), "| H1", fmt(plain_square[1]))
print("Rips, square + (11,0): H0", fmt(plain_outlier[0]), "| H1", fmt(plain_outlier[1]))
finite = lambda intervals: [bar for bar in intervals if math.isfinite(bar[1])]
print("Bottleneck distance between the two H0 diagrams (finite bars):",
      f"{gudhi.bottleneck_distance(finite(plain_square[0]), finite(plain_outlier[0])):.6f}",
      f"| sqrt(101)/2 = {math.sqrt(101) / 2:.6f}")
print("DTM-Rips k=1 equals Rips:", dtm_rips(WITH_OUTLIER, 1) == plain_outlier)
dtm = dtm_rips(WITH_OUTLIER, 2)
outlier_bar = max(finite(dtm[0]), key=lambda bar: bar[1] - bar[0])
print("DTM-Rips k=2, n=5: H0", fmt(dtm[0]), "| H1", fmt(dtm[1]))
print(f"Longest finite H0 lifetime: Rips {math.sqrt(101):.6f}, DTM-Rips k=2 {outlier_bar[1] - outlier_bar[0]:.6f}")
