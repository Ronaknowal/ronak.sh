"""Label tables without a person: a grid of clicks, the model's own score, a stability test, no duplicates.

    python label.py three-1.pt
"""
import sys

import numpy as np
import torch
from torchvision.ops import nms

import cups
import promptable as net

SIDE_CLICKS, STABLE, SAME_BOX, GOOD = 16, .95, .7, .75
MEANINGS = ("foam", "coffee", "cup", "plate", "spoon")


def true_masks(ids, objects):
    """Every valid mask in the picture with its name."""
    found = []
    for kind, members in objects:
        for depth in range(len(members)):
            name = ("cup", "coffee", "foam")[depth] if kind == "cup" else kind
            found.append((name, np.isin(ids, members[depth:])))
    return found


@torch.no_grad()
def candidates(model, picture):
    """Three masks for each of 16 x 16 clicks: marked pixels, own score, stability."""
    features = model.encoder(net.normal(torch.from_numpy(picture).permute(2, 0, 1)[None].to(net.device)))
    at = (torch.arange(SIDE_CLICKS, device=net.device) + .5) * cups.SIDE / SIDE_CLICKS
    xy = torch.stack(torch.meshgrid(at, at, indexing="xy"), -1).reshape(-1, 1, 2)
    kinds = torch.full((len(xy), 1), net.WANTED, device=net.device)
    _, logits, own = model.answer(net.repeated(features, len(xy)), xy, kinds)
    logits, own = logits[:, 1:].flatten(0, 1), own[:, 1:].flatten()
    stable = (logits > 1).sum((1, 2)) / (logits > -1).sum((1, 2)).clamp(min=1)
    clicked = torch.arange(len(xy), device=net.device).repeat_interleave(3)
    keep = (logits > 0).flatten(1).any(1)
    return (logits > 0)[keep], own[keep], stable[keep], clicked[keep]


def filtered(masks, own, stable, limit, use_score=True, use_stability=True):
    """Indices that pass the filters; of masks with nearly the same box only the best own score stays."""
    passed = torch.ones(len(own), dtype=torch.bool, device=own.device)
    if use_score:
        passed &= own >= limit
    if use_stability:
        passed &= stable >= STABLE
    index = passed.nonzero()[:, 0]
    if not len(index):
        return index
    boxes = net.box_of(masks[index]).reshape(-1, 4)
    return index[nms(boxes, own[index], SAME_BOX)]


def judge(masks, truths):
    """IoU of every kept mask (rows) with every true mask (columns)."""
    a = masks.flatten(1).float()
    b = torch.from_numpy(np.stack([t for _, t in truths])).to(a.device).flatten(1).float()
    both = a @ b.T
    return (both / (a.sum(1)[:, None] + b.sum(1) - both)).cpu().numpy()


def summary(sets, limit, **how):
    """Share of kept masks that are good; share of true masks that were found, by name."""
    good, found = [], {m: [] for m in MEANINGS}
    for (masks, own, stable, _), truths in sets:
        index = filtered(masks, own, stable, limit, **how)
        table = judge(masks[index], truths) if len(index) else np.zeros((0, len(truths)))
        good += (table.max(1) >= GOOD).tolist() if len(index) else []
        for k, (name, _) in enumerate(truths):
            found[name].append(bool(len(index)) and table[:, k].max() >= GOOD)
    return len(good), np.mean(good) if good else np.nan, {m: np.mean(v) for m, v in found.items()}


def prepare(model, seed, count):
    drawn = [cups.table(seed, i) for i in range(count)]
    return [(candidates(model, picture), true_masks(ids, objects)) for picture, ids, objects in drawn]


if __name__ == "__main__":
    model = net.load(sys.argv[1])
    validation = prepare(model, 31, 100)
    limits = np.arange(.30, .96, .02)
    shares = [summary(validation, l)[1] for l in limits]
    fitting = [l for l, s in zip(limits, shares) if s >= .9]
    limit = fitting[0] if fitting else limits[int(np.nanargmax(shares))]
    print(f"limit for the own score, from 100 validation tables: {limit:.2f}"
          + ("" if fitting else "  (no limit reached 90% good masks)"))
    test = prepare(model, 51, 200)
    names = [name for _, truths in test for name, _ in truths]
    print(f"{'200 new tables':22}{'kept':>7}{'good':>7}" + "".join(f"{m:>8}" for m in MEANINGS))
    print(f"{'true masks':22}{'':14}" + "".join(f"{names.count(m):8}" for m in MEANINGS))
    for title, how in (("both filters", {}), ("no stability test", dict(use_stability=False)),
                       ("no own-score test", dict(use_score=False)), ("neither", dict(use_score=False, use_stability=False))):
        kept, good, found = summary(test, limit, **how)
        print(f"{title:22}{kept:7}{good:7.3f}" + "".join(f"{found[m]:8.3f}" for m in MEANINGS))
