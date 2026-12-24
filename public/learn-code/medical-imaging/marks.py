"""From bright parts to marks, and from marks to scores per nodule, per scan and per patient."""
import numpy as np
from scipy import ndimage as nd

ALL = nd.generate_binary_structure(3, 1)                 # neighbours in the slice and in the slices above and below
RATES = (1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8)                # false marks per scan, as in LUNA16


def parts(mask, structure=ALL):
    """Voxel positions of every connected part of a mask."""
    label, n = nd.label(mask, structure)
    return [np.argwhere(label[box] == i + 1) + [s.start for s in box] for i, box in enumerate(nd.find_objects(label))]


def mark(voxels, score, spacing, balls, truth, believed=None):
    """One mark: score, the nodule it hits (-1: none), whether it covers nodule voxels, volume in ml.
    It hits the nearest nodule if its centre lies within the nodule's radius, and never needs to be nearer than 2.5 mm.
    believed: the spacing the program works with, if that is not the true one; it decides the volume it reports."""
    centre = (voxels.mean(0) + .5) * spacing - [0, 96, 96]
    away = [np.linalg.norm(centre - b[:3]) for b in balls]
    k = int(np.argmin(away)) if away else -1
    hit = k if away and away[k] <= max(balls[k][3] / 2, 2.5) else -1
    return [round(float(score), 7), hit, int(truth[tuple(voxels.T)].any()), round(len(voxels) * float(np.prod(spacing if believed is None else believed)) / 1000, 4)]


def tidy(marks):
    """At most 100 marks per scan. Of two marks on one nodule the higher counts; the other is neither right nor wrong."""
    seen, kept = set(), []
    for m in sorted(marks, key=lambda m: -m[0])[:100]:
        if m[1] >= 0 and m[1] in seen:
            continue
        seen.add(m[1]); kept.append(m)
    return kept


def at_limit(scans, counts, limit):
    """Counts at one score limit. counts[i] is the number of nodules in scan i."""
    found = false = false_without = 0; call = dict(hit=0, only_false=0, not_called=0, without_called=0, without_not_called=0)
    for marks, n in zip(scans, counts):
        now = [m for m in marks if m[0] >= limit]
        hits = sum(m[1] >= 0 for m in now); wrong = len(now) - hits
        found += hits; false += wrong
        if n:
            call['hit' if hits else 'only_false' if wrong else 'not_called'] += 1
        else:
            false_without += wrong; call['without_called' if wrong else 'without_not_called'] += 1
    return dict(found=found, nodules=int(sum(counts)), false_per_scan=false / len(scans),
                false_per_scan_without=false_without / max(1, sum(n == 0 for n in counts)), **call)


def curve(scans, counts):
    """Every reachable point (false marks per scan, share of nodules found), from strict to loose."""
    rows = sorted(((m[0], m[1] >= 0) for s in scans for m in s), key=lambda r: -r[0])
    points, found, false = [(0., 0.)], 0, 0
    for i, (score, hit) in enumerate(rows):
        found += hit; false += not hit
        if i + 1 == len(rows) or rows[i + 1][0] < score:             # equal scores enter together
            points.append((false / len(scans), found / max(1, sum(counts))))
    return points


def seven(scans, counts):
    """Share of nodules found, averaged over the seven rates of false marks."""
    c = curve(scans, counts)
    return float(np.mean([max(s for f, s in c if f <= r + 1e-9) for r in RATES]))


def tied(scans):
    """Size of the largest group of marks with one and the same score, as a share of all marks. No limit can cut inside it."""
    scores = [m[0] for s in scans for m in s]
    return max(np.unique(scores, return_counts=True)[1]) / len(scores) if scores else 0.


def limit_for(scans, counts, most=1.):
    """The lowest score limit with at most `most` false marks per scan."""
    values = sorted({m[0] for s in scans for m in s}, reverse=True); best = 9.
    for v in values:
        if at_limit(scans, counts, v)['false_per_scan'] > most:
            break
        best = v
    return best


if __name__ == '__main__':                               # a case small enough to check by hand
    scans = [[[.9, 0, 1, .5], [.6, -1, 0, .2]], [[.8, -1, 0, .3]], [[.7, -1, 0, .1], [.4, 1, 1, .1]], []]
    counts = [1, 0, 2, 0]
    for limit in (.75, .5, .3):
        print('limit', limit, at_limit(scans, counts, limit))
    print('mean over the seven rates', round(seven(scans, counts), 3))
