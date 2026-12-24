"""Which place learns which object? One-to-many by position, and one-to-one by lowest total cost.

    python assign.py
"""
import itertools

import numpy as np
import torch
from scipy.optimize import linear_sum_assignment

from boxes import iou_giou

SIDE = 128
STRIDES = (8, 16)
LARGE = 30  # objects whose longer side is at least this long belong to the stride-16 grid


def places():
    """Centres (x, y) of all places in input pixels, and the stride of each: 16 x 16 + 8 x 8 = 320."""
    centres, strides = [], []
    for s in STRIDES:
        c = (np.arange(SIDE // s) + .5) * s
        x, y = np.meshgrid(c, c)
        centres.append(np.c_[x.ravel(), y.ravel()])
        strides.append(np.full(x.size, float(s)))
    return np.concatenate(centres), np.concatenate(strides)


PLACES, STRIDE = places()


def one_to_many(boxes, repair=True):
    """For every place, the index of the object it learns, or -1.

    A place is offered an object of its own grid's size when it lies inside the box and within
    1.5 strides of the box centre. If several objects want a place, the smallest box takes it.
    That can leave an object with nothing, so repair gives such an object the nearest place
    that is not the only place of another object."""
    if len(boxes) == 0:
        return np.full(len(PLACES), -1)
    middle = (boxes[:, :2] + boxes[:, 2:]) / 2
    size = boxes[:, 2:] - boxes[:, :2]
    right_grid = (STRIDE[:, None] == 16) == (size.max(1) >= LARGE)[None]
    away = np.abs(PLACES[:, None] - middle[None]).max(2)
    inside = ((PLACES[:, None] > boxes[None, :, :2]) & (PLACES[:, None] < boxes[None, :, 2:])).all(2)
    offered = right_grid & inside & (away < 1.5 * STRIDE[:, None])
    away = np.where(right_grid, away, np.inf)
    offered[away.argmin(0), np.arange(len(boxes))] = True
    price = np.where(offered, size.prod(1)[None], np.inf)
    owner = np.where(offered.any(1), price.argmin(1), -1)
    if repair:
        for j in np.flatnonzero(np.bincount(owner[owner >= 0], minlength=len(boxes)) == 0):
            for i in away[:, j].argsort(kind="stable"):
                if owner[i] < 0 or (owner == owner[i]).sum() > 1:
                    owner[i] = j
                    break
    return owner


def pair_cost(own_logits, predicted, truth, class_weight=2.):
    """Cost of giving each prediction (row) to each truth (column): class + 5 x L1 + 2 x (-GIoU).

    own_logits[..., i, j] is the logit that prediction i gives to the class of truth j.
    The class part is the focal-loss form used by RT-DETR and other later DETR models."""
    p = own_logits.sigmoid()
    yes = .25 * (1 - p) ** 2 * -(p + 1e-8).log()
    no = .75 * p ** 2 * -(1 - p + 1e-8).log()
    a, b = predicted[..., :, None, :], truth[..., None, :, :]
    return class_weight * (yes - no) + 5 * (a - b).abs().sum(-1) / SIDE - 2 * iou_giou(a, b)[1]


def one_to_one(cost):
    """owner per prediction, or -1: every truth gets exactly one prediction, at the lowest total."""
    owner = np.full(cost.shape[0], -1)
    rows, columns = linear_sum_assignment(cost)
    owner[rows] = columns
    return owner


if __name__ == "__main__":
    print("a cost table: 3 objects, 4 slots")
    cost = np.array([[.2, 1.5, 1.6, 1.4], [1.8, .3, .4, 1.5], [1.7, .5, 1.3, 1.6]])
    print(cost)
    left, total, order = cost.copy(), 0, []
    for _ in range(3):
        i, j = np.unravel_index(left.argmin(), left.shape)
        order.append((int(i), int(j)))
        total += cost[i, j]
        left[i], left[:, j] = np.inf, np.inf
    print("cheapest first:", order, "total", round(total, 1))
    ways = sorted((round(float(sum(cost[i, s] for i, s in enumerate(w))), 1), w)
                  for w in itertools.permutations(range(4), 3))
    print(f"all {len(ways)} ways, three best:", ways[:3])
    i, j = linear_sum_assignment(cost)
    print("SciPy:", list(zip(i.tolist(), j.tolist())), "total", round(cost[i, j].sum(), 1))

    from trays import make
    _, boxes, kinds = make(500, seed=2)
    for repair in (False, True):
        given = [np.bincount(o[o >= 0], minlength=len(b)) for b in boxes for o in [one_to_many(b, repair)]]
        counts = np.concatenate(given)
        missing = np.concatenate([k[g == 0] for k, g in zip(kinds, given)])
        print(f"\nsmallest box wins, repair={repair}: {np.mean([g.sum() for g in given]):.1f} of {len(PLACES)} places "
              f"learn an object, {counts.min()} to {counts.max()} per object, mean {counts.mean():.1f}")
        print(f"  objects without a place: {len(missing)} of {len(counts)}, of which spoons: {(missing == 2).sum()}"
              f" ({(missing == 2).sum() / sum((k == 2).sum() for k in kinds):.1%} of all spoons)")
    positives = np.mean([g.sum() for g in given])
    for start in (.5, .01):
        print(f"start at p={start}: pull of empty outputs {start * (3 * len(PLACES) - positives):.1f}, "
              f"of the others {(1 - start) * positives:.1f}")

    try:
        from transformers.loss.loss_rt_detr import RTDetrHungarianMatcher
        from transformers import RTDetrConfig
    except ImportError:
        print("\ntransformers is not installed: library check skipped")
    else:
        g = torch.Generator().manual_seed(0)
        logits, predicted = torch.randn(12, 3, generator=g), torch.rand(12, 4, generator=g) * .3 + .2
        truth, kind = torch.rand(4, 4, generator=g) * .3 + .2, torch.tensor([0, 2, 2, 1])
        theirs = RTDetrHungarianMatcher(RTDetrConfig())(
            {"logits": logits[None], "pred_boxes": predicted[None]}, [{"class_labels": kind, "boxes": truth}])[0]
        corners = lambda b: torch.cat([b[:, :2] - b[:, 2:] / 2, b[:, :2] + b[:, 2:] / 2], 1)
        p = logits.sigmoid()[:, kind]
        focal = .25 * (1 - p) ** 2 * -(p + 1e-8).log() - .75 * p ** 2 * -(1 - p + 1e-8).log()
        ours = 2 * focal + 5 * torch.cdist(predicted, truth, p=1) \
            - 2 * iou_giou(corners(predicted)[:, None], corners(truth)[None])[1]  # theirs uses L1 on centre and size
        i, j = linear_sum_assignment(ours.numpy())
        print("\nsame pairs as the RT-DETR matcher in transformers:",
              i.tolist() == theirs[0].tolist() and j.tolist() == theirs[1].tolist())
