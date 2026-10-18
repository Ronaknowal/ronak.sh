"""Cubical persistence of handwritten digits: a small F2 reducer versus GUDHI.
Install: python -m pip install numpy==2.3.5 scikit-learn==1.7.2 gudhi==3.13.0
Run: python digits_cubical.py
The digits are scikit-learn's bundled 8 x 8 images (ink 0..16), so no download is needed.
"""
import math
import sys

import numpy as np
import gudhi
from sklearn.datasets import load_digits

LONG = 4.0  # "long loop" means lifetime >= 4 ink units on the 0..16 scale


def closed_pixel_cells(values):
    """Cells of the closed-pixel (top-cell) complex of a 2-D array.

    A pixel is a closed square entering at its own value. Every edge and corner
    enters at the smallest value among the pixels that contain it, so a cell is
    never present before its faces. Returns (value, dimension, key, faces) tuples.
    """
    values = np.asarray(values, dtype=np.float64)
    if values.ndim != 2 or values.size > 400 or not np.isfinite(values).all():
        raise ValueError("Expected a finite 2-D array with at most 400 pixels")
    height, width = values.shape
    corner, side, cells = {}, {}, []
    for r in range(height):
        for c in range(width):
            v = values[r, c]
            corners = [(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)]
            sides = [((r, c), (r, c + 1)), ((r + 1, c), (r + 1, c + 1)),
                     ((r, c), (r + 1, c)), ((r, c + 1), (r + 1, c + 1))]
            for p in corners:
                corner[p] = min(corner.get(p, math.inf), v)
            for s in sides:
                side[s] = min(side.get(s, math.inf), v)
            cells.append((v, 2, ("pixel", r, c), [("side",) + s for s in sides]))
    cells += [(v, 0, ("corner",) + p, []) for p, v in corner.items()]
    cells += [(v, 1, ("side",) + s, [("corner",) + s[0], ("corner",) + s[1]]) for s, v in side.items()]
    # Increasing value, then dimension: at a tie every face precedes its cofaces.
    cells.sort(key=lambda cell: (cell[0], cell[1], cell[2]))
    return cells


def persistence(cells):
    """Standard F2 column reduction. Returns sorted (dimension, birth, death) bars."""
    row = {cell[2]: i for i, cell in enumerate(cells)}
    owner, paired, bars = {}, set(), []
    for column, (value, dim, _, faces) in enumerate(cells):
        boundary = {row[f] for f in faces}
        while boundary and max(boundary) in owner:  # cancel the lowest 1 (XOR)
            boundary ^= owner[max(boundary)]
        if boundary:
            pivot = max(boundary)
            owner[pivot] = boundary
            paired.update((pivot, column))
            if value > cells[pivot][0]:  # skip zero-length bookkeeping pairs
                bars.append((cells[pivot][1], cells[pivot][0], value))
    bars += [(c[1], c[0], math.inf) for i, c in enumerate(cells) if i not in paired]
    return sorted(bars)


def gudhi_bars(values, as_vertices=False):
    """GUDHI cubical persistence with F2 coefficients, zero-length bars removed."""
    values = np.asarray(values, dtype=np.float64)
    if as_vertices:
        complex_ = gudhi.CubicalComplex(vertices=values)
    else:
        complex_ = gudhi.CubicalComplex(top_dimensional_cells=values)
    pairs = complex_.persistence(homology_coeff_field=2, min_persistence=0)
    return sorted((dim, b, d) for dim, (b, d) in pairs if d > b)


def show(bars, dim, sign=1):
    """Format bars of one dimension; sign=-1 turns negated ink back into ink."""
    shown = []
    for k, b, d in bars:
        if k == dim:
            end = "inf" if math.isinf(d) else f"{sign * d:g}"
            shown.append(f"[{sign * b:g}, {end})")
    return ", ".join(shown) or "none"


def long_loops(bars):
    return [(k, b, d) for k, b, d in bars if k == 1 and d - b >= LONG]


# 1. The pixel convention. Two low pixels meet only at a corner.
corner = [[1, 3, 3], [3, 1, 3], [3, 3, 3]]
print("Corner pattern H0, closed pixels (scratch):", show(persistence(closed_pixel_cells(corner)), 0))
print("Corner pattern H0, GUDHI top_dimensional_cells:", show(gudhi_bars(corner), 0))
print("Corner pattern H0, GUDHI vertices (other convention):", show(gudhi_bars(corner, as_vertices=True), 0))

# 2. Four digits under the superlevel ink filtration: negate ink, then use sublevel sets.
digits = load_digits()
for index in (0, 1, 8, 18):
    image = -digits.images[index]
    ours, theirs = persistence(closed_pixel_cells(image)), gudhi_bars(image)
    print(f"Image {index}, label {digits.target[index]}: long H1 as [ink birth, ink death):",
          show(long_loops(ours), 1, sign=-1), "| GUDHI agrees:", ours == theirs)

# 3. Every image: compare the full bar multisets, then count long loops per class.
mismatches, counts = 0, {label: [] for label in range(10)}
for image, label in zip(digits.images, digits.target):
    ours = persistence(closed_pixel_cells(-image))
    mismatches += ours != gudhi_bars(-image)
    counts[int(label)].append(len(long_loops(ours)))
print(f"All {len(digits.images)} images: bar multisets differing from GUDHI = {mismatches}")
for label, values in counts.items():
    share = np.bincount(values, minlength=3)[:3] / len(values)
    print(f"  digit {label} (n={len(values)}): share with 0/1/2 long loops = "
          f"{share[0]:.3f}/{share[1]:.3f}/{share[2]:.3f}")
if mismatches:
    sys.exit("The scratch reducer and GUDHI disagree")
