"""Design fixtures for the Topology & TDA reading-flow revision (design r2).

r2 adds: the 3x1 rectangle used by the lab and GUDHI bridge, the epsilon-indexed
Jung factor, the far-outlier fixture, an elder-rule pixel preset, the four selected
digit images and the digit lifetime-cutoff sensitivity. Sections A-F are unchanged
from r1.

Run: python -B design-fixtures-r2.py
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

print('G. Rectangle 3x1 (lab sample and GUDHI bridge)')
bars = reduce(rips_cells([(0, 0), (3, 0), (3, 1), (0, 1)]))
print('  H0', positive(bars, 0))
print('  H1', positive(bars, 1), 'sqrt10 =', round(math.sqrt(10), 6))

print('H. Rips-Cech chain in the lesson convention (Cech_eps uses balls of radius eps/2)')
for N in (2, 3):
    print(f'  N={N}: Rips_eps subset Cech_(eps*sqrt(2N/(N+1))), factor =', round(math.sqrt(2 * N / (N + 1)), 6))
print('  planar check: Rips face at 2, Cech face at', round(4 / math.sqrt(3), 6), '= 2 *', round(2 / math.sqrt(3), 6))

print('I. One far outlier: square plus (11, 0)')
outlier = square + [(11, 0)]
near = min(math.dist((11, 0), q) for q in square)
bars = reduce(rips_cells(outlier))
h0_sq, h0_out = positive(reduce(rips_cells(square)), 0), positive(bars, 0)
print('  nearest-vertex distance', round(near, 6), '= sqrt(101)', round(math.sqrt(101), 6))
print('  H0 with outlier', h0_out)
print('  H1 with outlier', positive(bars, 1))
# Bottleneck by brute force over the finite H0 bars (essential bars match each other).
fin_a = [b for b in h0_sq if math.isfinite(b[1])]
fin_b = [b for b in h0_out if math.isfinite(b[1])]
from itertools import permutations
best = math.inf
diag = lambda p: (p[1] - p[0]) / 2
cost = lambda p, q: max(abs(p[0] - q[0]), abs(p[1] - q[1]))
pad_a = fin_a + [None] * len(fin_b)
for perm in permutations(range(len(pad_a)), len(fin_b)):
    used = set(perm)
    costs = [diag(fin_b[j]) if pad_a[i] is None else cost(pad_a[i], fin_b[j]) for j, i in enumerate(perm)]
    costs += [diag(fin_a[i]) for i in range(len(fin_a)) if i not in used]
    best = min(best, max(costs))
print('  bottleneck H0 square vs square+outlier =', round(best, 6), ' half of bar =', round(near / 2, 6))

print('J. Elder-rule pixel preset (sublevel): top row 1,3,2; other pixels 3')
elder = np.array([[1, 3, 2], [3, 3, 3], [3, 3, 3]])
bars = reduce_sorted(cubical_cells(elder, superlevel=False))
print('  H0', positive(bars, 0), ' H1', positive(bars, 1))

print('K. Selected digit images (first index meeting each description, lifetime >= 4)')
def long_bars(image, cutoff=4.0):
    bars = reduce_sorted(cubical_cells(image, superlevel=True))
    return sorted(((round(-b, 3), round(-d, 3)) for k, b, d in bars if k == 1 and d - b >= cutoff), key=lambda x: -x[0])
wanted = [(0, 1, 'a 0 with one loop'), (1, 0, 'a 1 with none'), (8, 2, 'an 8 with two'), (8, 1, 'an 8 with one')]
for label, n_loops, text in wanted:
    for idx, (image, t) in enumerate(zip(digits.images, digits.target)):
        if t == label and len(long_bars(image)) == n_loops:
            print(f'  {text}: index {idx}; long H1 bars as (ink birth, ink death) = {long_bars(image)}')
            print('    image rows:', [list(map(int, row)) for row in image])
            break

print('L. Lifetime-cutoff sensitivity (share of images)')
lifetimes = {}
for image, label in zip(digits.images, digits.target):
    bars = reduce_sorted(cubical_cells(image, superlevel=True))
    lifetimes.setdefault(int(label), []).append([d - b for k, b, d in bars if k == 1 and math.isfinite(d)])
for cutoff in (2, 3, 4, 5, 6):
    zero_one = np.mean([sum(l >= cutoff for l in ls) == 1 for ls in lifetimes[0]])
    eight_two = np.mean([sum(l >= cutoff for l in ls) == 2 for ls in lifetimes[8]])
    print(f'  cutoff {cutoff}: 0 with one loop {zero_one:.3f}; 8 with two loops {eight_two:.3f}')
