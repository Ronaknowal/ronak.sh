"""Score class maps and object masks: accuracy, mask IoU, Dice, boundary IoU and panoptic quality.

Rows of the confusion matrix are true classes, columns predicted ones. Pixels with true class 255 are ignored.
"""
import cv2
import numpy as np

IGNORE = 255


def confusion(true, pred, k):
    """How many pixels of true class i were given class j. Add matrices to score a whole set."""
    seen = true != IGNORE
    return np.bincount(k * true[seen].astype(int) + pred[seen], minlength=k * k).reshape(k, k)


def overlap(m):
    """Mask IoU and Dice of every class; NaN for a class that is neither true nor predicted."""
    shared, true, pred = np.diag(m), m.sum(1), m.sum(0)
    with np.errstate(invalid="ignore"):
        return shared / (true + pred - shared), 2 * shared / (true + pred)


def band(mask, d):
    """The pixels of a mask within d steps of its outline. The picture's own border is not an outline."""
    inner = cv2.erode(mask.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=d,
                      borderType=cv2.BORDER_CONSTANT, borderValue=1)
    return mask & (inner == 0)


def boundary_counts(true, pred, k, d):
    """Shared and joined pixels of the two bands, per class. Add them over a set, then divide."""
    seen, out = true != IGNORE, np.zeros((k, 2), int)
    for c in range(k):
        a, b = band(true == c, d) & seen, band(pred == c, d) & seen
        out[c] = (a & b).sum(), (a | b).sum()
    return out


def panoptic_counts(true, true_ids, pred, pred_ids, k):
    """Per class: sum of the pairs' IoU, pairs, unmatched predictions, missed objects."""
    out = np.zeros((k, 4))
    void = true == IGNORE
    for c in range(k):
        T = [(true == c) & (true_ids == i) for i in np.unique(true_ids[true == c])]
        P = [(pred == c) & (pred_ids == i) for i in np.unique(pred_ids[pred == c])]
        paired = set()
        for t in T:
            for j, p in enumerate(P):
                shared = (t & p).sum()
                iou = shared / (t.sum() + (p & ~void).sum() - shared)
                if iou > 0.5:                                  # at most one p can do this: no two overlap
                    out[c, :2] += iou, 1
                    paired.add(j)
        left = [p for j, p in enumerate(P) if j not in paired and (p & void).sum() <= 0.5 * p.sum()]
        out[c, 2:] = len(left), len(T) - len(paired)
    return out


def quality(counts):
    """SQ, RQ and PQ of every class. SQ is 0 without a pair; all three are NaN for an absent class."""
    total, pairs, extra, missed = np.asarray(counts, float).T
    with np.errstate(invalid="ignore"):
        rq = pairs / (pairs + extra / 2 + missed / 2)
        sq = np.where(pairs > 0, total / np.maximum(pairs, 1), np.where(np.isnan(rq), np.nan, 0))
    return sq, rq, sq * rq


def table_grid():
    """8 x 12 pixels: table 0, cloth 1, two touching plates 2, one spoon 3."""
    y, ids = np.zeros((8, 12), int), np.zeros((8, 12), int)
    y[:, 8:] = 1
    y[1:5, 1:9], ids[1:5, 1:5], ids[1:5, 5:9] = 2, 1, 2
    y[6, 2:10], ids[6, 2:10] = 3, 3
    return y, ids


def answers():
    """Answer A outlines everything a little wrong; answer B misses the spoon and nothing else."""
    a, a_ids = np.zeros((8, 12), int), np.zeros((8, 12), int)
    a[:, 8:] = 1
    a[1:5, 1:4], a[1:5, 5:10], a[6, 2:5] = 2, 2, 3
    a_ids[1:5, 1:4], a_ids[1:5, 5:10], a_ids[6, 2:5] = 1, 2, 3
    b, b_ids = table_grid()
    b[6, 2:8], b[6, 8:10], b_ids[6] = 0, 1, 0
    return (a, a_ids), (b, b_ids)


def show(values):
    return " ".join("   -  " if np.isnan(v) else f"{v:6.3f}" for v in values)


if __name__ == "__main__":
    from sklearn.metrics import jaccard_score
    y, ids = table_grid()
    print("                    table  cloth  plate  spoon")
    for name, (p, p_ids) in zip("AB", answers()):
        m = confusion(y, p, 4)
        iou, dice = overlap(m)
        sq, rq, pq = quality(panoptic_counts(y, ids, p, p_ids, 4))
        print(f"answer {name}  mask IoU ", show(iou), f"  mean {iou.mean():.3f}   pixel accuracy {np.trace(m) / m.sum():.3f}")
        print("          Dice     ", show(dice), f"  mean {dice.mean():.3f}")
        print("          PQ       ", show(pq), f"  mean {pq.mean():.3f}   mean SQ {sq.mean():.3f}   mean RQ {rq.mean():.3f}")
        assert np.allclose(iou, jaccard_score(y.ravel(), p.ravel(), average=None, zero_division=0))
    one = np.where(ids == 2, 1, ids)
    counts = panoptic_counts(y, ids, y, one, 4)[2]
    print("perfect class map, both plates numbered 1: plate mask IoU 1, pairs", int(counts[1]),
          " unmatched", int(counts[2]), " missed", int(counts[3]), f" PQ {quality([counts])[2][0]:.3f}")

    print("\nThe same mistake, one pixel shaved off a disc")
    print("radius   mask IoU   boundary IoU with a band of 1, 2 and 4 pixels")
    r, c = np.mgrid[:200, :200] - 99.5
    for radius in (4, 8, 16, 32, 64):
        a, b = r * r + c * c <= radius ** 2, r * r + c * c <= (radius - 1) ** 2
        edge = [boundary_counts(a.astype(int), b.astype(int), 2, d)[1] for d in (1, 2, 4)]
        print(f"{radius:4d}     {(a & b).sum() / (a | b).sum():.3f}     ", "  ".join(f"{s / u:.3f}" for s, u in edge))
    disc = r * r + c * c <= 32 ** 2
    for name, pred in (("a hole of radius 5", disc & (r * r + c * c > 25)), ("emptied down to its 2-pixel band", band(disc, 2))):
        s, u = boundary_counts(disc.astype(int), pred.astype(int), 2, 2)[1]
        print(f"radius 32, {name}: mask IoU {(disc & pred).sum() / disc.sum():.3f}, boundary IoU (2 pixels) {s / u:.3f}")

    print("\nTwo pictures, two models")
    for name, j in (("model 1", np.array([0.90, 0.10])), ("model 2", np.array([0.52, 0.45]))):
        print(f"{name}: mask IoU {j}, mean {j.mean():.3f}; mean Dice {(2 * j / (1 + j)).mean():.3f}")
