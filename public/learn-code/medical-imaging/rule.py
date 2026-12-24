"""The simple rule: bright parts of the lung, joined across slices, scored by how round they are."""
from itertools import product
import numpy as np
from scipy import ndimage as nd
from marks import ALL, mark, parts, seven, tidy

FLAT = ALL.copy(); FLAT[0] = FLAT[2] = False             # neighbours in the same slice only
BRIGHT = (-750, -700, -600, -500, -400, -300, -200, -100)      # HU limits tried
SMALLEST = (.01, .02, .04, .08)                          # smallest volume in ml
CUT = (0, 1)                                             # one opening step cuts thin bridges to vessels


def roundness(voxels, spacing):
    """Volume (or area) divided by that of the ball (or disc) around the part's longest direction."""
    x = (voxels - voxels.mean(0)) * spacing
    long = np.linalg.eigh(x.T @ x)[1][:, -1]
    side = np.prod(spacing) ** (1 / len(spacing))
    length = np.ptp(x @ long) + side
    return len(voxels) * np.prod(spacing) / ((np.pi / 6) * length ** 3 if len(spacing) == 3 else (np.pi / 4) * length ** 2)


def bright_parts(hu, lung, bright, cut):
    mask = (hu > bright) & lung
    return parts(nd.binary_opening(mask, ALL) if cut else mask)


def rule(hu, lung, spacing, setting, one_slice=False):
    """List of (voxels, score). one_slice: only the slice in which the part is largest is judged."""
    bright, smallest, cut = setting; out = []
    for v in bright_parts(np.clip(hu, -1000, 400), lung, bright, cut):
        if len(v) * np.prod(spacing) / 1000 < smallest:
            continue
        if one_slice:
            z, size = np.unique(v[:, 0], return_counts=True)
            score = roundness(v[v[:, 0] == z[size.argmax()]][:, 1:], spacing[1:])
        else:
            score = roundness(v, spacing)
        out.append((v, score))
    return out


def tune(cases, one_slice=False, cuts=CUT):
    """Best brightness limit and smallest volume for each value of `cut`. cases: (hu, lung, truth, balls) on scanner A's grid."""
    spacing, counts, best = np.array([2.5, 2., 2.]), [len(c[3]) for c in cases], {}
    for cut, bright in product(cuts, BRIGHT):
        found = [[(len(v) * .01, mark(v, s, spacing, c[3], c[2])) for v, s in rule(c[0], c[1], spacing, (bright, 0, cut), one_slice)] for c in cases]
        for smallest in SMALLEST:
            value = seven([tidy([m for ml, m in f if ml >= smallest]) for f in found], counts)
            if cut not in best or value > best[cut][0]:
                best[cut] = (value, (bright, smallest, cut))
    return best
