"""Design fixtures for the Topology & TDA reading-flow revision (design r1).

Run: python -B design-fixtures-r1.py
Needs NumPy and scikit-learn (for the bundled, offline digits images). It uses
its own small F2 reducer, so no TDA library is required. It checks the values
the design proposes to state in new or changed teaching.
"""
from itertools import combinations
import math
import sys

import numpy as np
from sklearn.datasets import load_digits

sys.dont_write_bytecode = True


def reduce_sorted(cells):
    """Standard F2 column reduction; cells are (value, key, faces, dim), faces first.

    Returns (dimension, birth, death) per class; death is inf when unpaired.
    """
    index = {key: i for i, (_, key, _, _) in enumerate(cells)}
    owner, paired, out = {}, set(), []
    for column, (value, key, faces, dim) in enumerate(cells):
        boundary = {index[f] for f in faces}
        while boundary and max(boundary) in owner:
            boundary ^= owner[max(boundary)]
        if boundary:
            pivot = max(boundary)
            owner[pivot] = boundary
            paired.update((pivot, column))
            out.append((cells[pivot][3], cells[pivot][0], value))
    for i, cell in enumerate(cells):
        if i not in paired:
            out.append((cell[3], cell[0], math.inf))
    return out


def reduce(cells):
    """Sort (value, key, faces, dim) cells by value, then dimension, then key."""
    return reduce_sorted(sorted(cells, key=lambda c: (c[0], c[3], c[1])))


def rips_cells(points, max_dim=2):
    pts = np.asarray(points, float)
    dist = np.linalg.norm(pts[:, None] - pts[None], axis=2)
    cells = []
    for size in range(1, max_dim + 2):
        for verts in combinations(range(len(pts)), size):
            value = max((dist[a, b] for a, b in combinations(verts, 2)), default=0.0)
            faces = list(combinations(verts, size - 1)) if size > 1 else []
            cells.append((float(value), verts, faces, size - 1))
    return cells


def positive(bars, dim):
    return sorted((round(b, 6), round(d, 6) if math.isfinite(d) else d)
                  for k, b, d in bars if k == dim and d - b > 1e-12)


print('A. Rips barcodes, diameter convention')
square = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
bars = reduce(rips_cells(square))
print('  square H0', positive(bars, 0))
print('  square H1', positive(bars, 1), 'sqrt8 =', round(math.sqrt(8), 6))
rect = [(0, 0), (4, 0), (4, 3), (0, 3)]
bars = reduce(rips_cells(rect))
print('  rectangle 4x3 H0', positive(bars, 0))
print('  rectangle 4x3 H1', positive(bars, 1))

print('B. Cech versus Rips, equilateral side 2')
d = 2
jung = math.sqrt(d / (2 * (d + 1)))
print('  Jung ratio sqrt(d/(2(d+1))) =', round(jung, 6), ' radius for diameter 2 =', round(2 * jung, 6),
      ' 2/sqrt3 =', round(2 / math.sqrt(3), 6))
print('  Cech face enters at eps =', round(4 / math.sqrt(3), 6))


def cubical_cells(image, superlevel=True):
    """Closed-pixel (top-cell) cubical filtration of an h x w image.

    A pixel enters at value -I (superlevel of ink) and every vertex/edge enters
    at the smallest value among its incident pixels.
    """
    img = -np.asarray(image, float) if superlevel else np.asarray(image, float)
    h, w = img.shape
    cells = []
    vert_val, edge_val = {}, {}
    for r in range(h):
        for c in range(w):
            v = img[r, c]
            corners = [(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)]
            edges = [((r, c), (r, c + 1)), ((r + 1, c), (r + 1, c + 1)),
                     ((r, c), (r + 1, c)), ((r, c + 1), (r + 1, c + 1))]
            for p in corners:
                vert_val[p] = min(vert_val.get(p, math.inf), v)
            for e in edges:
                edge_val[e] = min(edge_val.get(e, math.inf), v)
            cells.append((v, ('sq', r, c), [('e',) + e for e in edges], 2))
    for p, v in vert_val.items():
        cells.append((v, ('v',) + p, [], 0))
    for e, v in edge_val.items():
        cells.append((v, ('e',) + e, [('v',) + e[0], ('v',) + e[1]], 1))
    # Sort by value then dimension so faces precede cofaces at ties.
    cells.sort(key=lambda c: (c[0], c[3], str(c[1])))
    return cells


print('C. Ring image from the lesson (values 1 ring, 3 centre), sublevel')
ring = np.array([[1, 1, 1], [1, 3, 1], [1, 1, 1]])
print('  H1', positive(reduce_sorted(cubical_cells(ring, superlevel=False)), 1))

print('D. Real data: scikit-learn digits (UCI optical digits), superlevel ink filtration')
digits = load_digits()
LONG = 4.0  # ink-intensity units on the 0..16 scale
table = {}
for image, label in zip(digits.images, digits.target):
    bars = reduce_sorted(cubical_cells(image, superlevel=True))
    long_loops = sum(1 for k, b, dth in bars if k == 1 and dth - b >= LONG)
    table.setdefault(int(label), []).append(long_loops)
for label in range(10):
    counts = np.array(table[label])
    dist = np.bincount(counts, minlength=3)[:3]
    print(f'  digit {label}: n={len(counts)} mean long H1={counts.mean():.3f} '
          f'share 0/1/2 loops={dist[0] / len(counts):.3f}/{dist[1] / len(counts):.3f}/{dist[2] / len(counts):.3f}')

print('E. Persistence-image pixel and landscape values')
Phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
pixel = (Phi(2) - Phi(0)) * (Phi(0) - Phi(-2))
print('  pixel [0,1]x[2,3], bar [0,3), h=0.5:', round(pixel, 9))
tent = lambda b, dd, x: max(0.0, min(x - b, dd - x))
for x in (1.5, 2.0):
    heights = sorted((tent(0, 3, x), tent(1, 4, x)), reverse=True)
    print(f'  landscape at eps={x}: lambda1={heights[0]} lambda2={heights[1]}')

print('F. Matching practice: A={(2,10),(4,10)}, B={(3,10),(0,10)}')
cost = lambda p, q: max(abs(p[0] - q[0]), abs(p[1] - q[1]))
A, B = [(2, 10), (4, 10)], [(3, 10), (0, 10)]
greedy = [cost(A[0], B[0]), cost(A[1], B[1])]
swap = [cost(A[0], B[1]), cost(A[1], B[0])]
print('  greedy', greedy, 'max', max(greedy), ' swap', swap, 'max', max(swap),
      'W2', round(math.sqrt(sum(c * c for c in swap)), 6))
