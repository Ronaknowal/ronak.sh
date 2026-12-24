"""Average precision from ranked boxes. Follows COCO's published rule (cocoeval.py); not checked against pycocotools.

The same: rank by score; a truth can be used once; a detection takes the free truth it overlaps most,
if that reaches the IoU level; precision envelope; 101 recall points; ten levels; classes without truths left out.
Different, or a choice: equal overlaps go to the first truth (COCO: the last); at most 100 boxes per picture
(COCO: per picture and class); no crowd boxes; no size bands. Equal scores keep the order of the pictures, as in COCO.

    python ap.py
"""
import numpy as np

from trays import overlaps

LEVELS = np.linspace(.5, .95, 10)
RECALL_POINTS = np.linspace(0, 1, 101)


def judge(detections, boxes, kinds, classes=3):
    """detections: per picture (scores, classes, boxes), best score first.
    For each class: scores, picture numbers, right or wrong at each level, whether the box lies on
    an object of its class at all (IoU 0.5), and the number of truths in every picture."""
    out = []
    for c in range(classes):
        scores, pictures, right, near = [], [], [], []
        for n, ((s, k, b), truth, truth_kind) in enumerate(zip(detections, boxes, kinds)):
            s, b, t = s[k == c], b[k == c], truth[truth_kind == c]
            ok, close = np.zeros((len(LEVELS), len(s)), bool), np.zeros(len(s), bool)
            if len(s) and len(t):
                iou = overlaps(b, t)
                used = np.zeros((len(LEVELS), len(t)), bool)
                close = iou.max(1) >= LEVELS[0]
                for d in np.flatnonzero(close):
                    free = np.where(used, -1., iou[d])
                    best = free.argmax(1)
                    hit = free[np.arange(len(LEVELS)), best] >= LEVELS
                    used[hit, best[hit]] = True
                    ok[:, d] = hit
            scores.append(s)
            pictures.append(np.full(len(s), n))
            right.append(ok)
            near.append(close)
        scores = np.concatenate(scores)
        order = np.argsort(-scores, kind="stable")
        out.append(dict(score=scores[order], picture=np.concatenate(pictures)[order],
                        right=np.concatenate(right, 1)[:, order], near=np.concatenate(near)[order],
                        truths=np.array([(k == c).sum() for k in kinds])))
    return out


def curve(right, truths, weight=None):
    """Recall and precision after each ranked box; weight counts a box several times."""
    w = np.ones(len(right)) if weight is None else weight
    hits, seen = np.cumsum(right * w), np.cumsum(w)
    return hits / truths, hits / np.maximum(seen, 1e-12)


def average_precision(recall, precision):
    envelope = np.maximum.accumulate(precision[::-1])[::-1]
    at = np.searchsorted(recall, RECALL_POINTS, side="left")
    return np.append(envelope, 0)[at].mean()


def ap_table(judged, picture_weight=None):
    """AP for each class (row) and level (column); nan where a class has no truths."""
    table = np.full((len(judged), len(LEVELS)), np.nan)
    for c, j in enumerate(judged):
        w = np.ones(len(j["truths"])) if picture_weight is None else picture_weight
        total = (j["truths"] * w).sum()
        if total:
            for a in range(len(LEVELS)):
                table[c, a] = average_precision(*curve(j["right"][a], total, w[j["picture"]]))
    return table


def summary(table):
    return {"AP": 100 * np.nanmean(table), "AP50": 100 * np.nanmean(table[:, 0]), "AP75": 100 * np.nanmean(table[:, 5])}


if __name__ == "__main__":
    right = np.array([1, 0, 1, 1, 0, 1])
    recall, precision = curve(right, truths=5)
    envelope = np.maximum.accumulate(precision[::-1])[::-1]
    print("rank  right  recall  precision  envelope")
    for i in range(6):
        print(f"{i + 1:4d}  {right[i]:5d}  {recall[i]:6.2f}  {precision[i]:9.3f}  {envelope[i]:8.3f}")
    step = np.diff(np.r_[0, recall])
    print(f"stepwise {(step * precision).sum():.3f}, under the envelope {(step * envelope).sum():.3f}, "
          f"101 recall points {average_precision(recall, precision):.3f}")
    for name, rows in (("a wrong box added at the end", np.r_[right, 0]), ("the same box at the top", np.r_[0, right])):
        print(f"{name}: {average_precision(*curve(rows, 5)):.3f}")

    truth = [np.array([[10., 10, 50, 50]])]
    one = [np.array([0])]
    slip = (np.array([.9]), np.array([0]), np.array([[14., 10, 54, 50]]))
    twice = (np.array([.9, .8]), np.array([0, 0]), np.array([[10., 10, 50, 50], [11., 10, 51, 50]]))
    for name, found in (("4 px slip on a 40 px box", slip), ("a perfect box and a copy", twice)):
        t = ap_table(judge([found], truth, one))
        print(f"{name}: levels passed {int(np.nansum(t[0] > .99))} of 10, AP {100 * np.nanmean(t):.0f}")
