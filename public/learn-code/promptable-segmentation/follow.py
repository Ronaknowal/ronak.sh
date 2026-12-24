"""Follow one cup through drawn clips with a memory of earlier frames. Nothing is trained.
A place in the new frame looks for places with similar colors in the stored frames and reads their masks.

    python follow.py tune 61 8      choose the settings on 8 clips of each kind
    python follow.py test 71 25     score 25 new clips of each kind once
"""
import json
import sys
from itertools import product

import cv2
import numpy as np
import torch

from cups import ANGLES, RING, color, color_away_from, iou

device = "cuda" if torch.cuda.is_available() else "cpu"
KINDS = ("slide", "turn", "hide", "twin")
FRAMES, HEIGHT, WIDTH, ZOOM = 16, 64, 96, 3


def fill(points):
    m = np.zeros((HEIGHT * ZOOM, WIDTH * ZOOM), np.uint8)
    cv2.fillPoly(m, [np.round((points * ZOOM - .5) * 16).astype(np.int32)], 1, cv2.LINE_8, 4)
    return m.astype(bool)


def clip(kind, r):
    """16 frames and the true mask of the cup in each. The kinds differ only in what happens on the way."""
    table = color(r)
    china = color_away_from(r, [table])
    coffee = color_away_from(r, [china])
    tray = color_away_from(r, [table, china, coffee], 60)
    size, angle = r.uniform(14, 17), r.uniform(0, 2 * np.pi)
    start, step = np.array([r.uniform(13, 15), r.uniform(24, 40)]), np.array([r.uniform(4.3, 4.7), r.uniform(-.3, .3)])
    aside = r.choice([-1, 1]) * (size + r.uniform(1, 4))
    grain = cv2.resize(r.normal(0, 8, (16, 24)), (WIDTH * ZOOM, HEIGHT * ZOOM), interpolation=cv2.INTER_NEAREST)

    def cup(center, a):
        turn = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
        handle = np.array([[.8, -.25], [1.5, -.25], [1.5, .25], [.8, .25]]) * size / 2 @ turn
        return fill(RING * size / 2 + center) | fill(handle + center), fill(RING * size * .35 + center)

    frames, truth = [], []
    if kind == "hide":                                        # the tray covers the cup completely in frames 6 to 9
        left = np.where(cup(start + step * 6, angle)[0].any(0))[0].min() - 2
        right = np.where(cup(start + step * 9, angle)[0].any(0))[0].max() + 3
    for t in range(FRAMES):
        picture = np.ones((HEIGHT * ZOOM, WIDTH * ZOOM, 3)) * table + grain[..., None]
        light = 1 - .03 * t if kind == "turn" else 1.
        if kind == "twin":
            other = start + step * t
            whole, inside = cup(np.array([WIDTH - other[0], other[1] + aside]), angle + 2)
            picture[whole], picture[inside] = china, coffee
        whole, inside = cup(start + step * t, angle + (.35 * t if kind == "turn" else 0))
        picture[whole], picture[inside] = china * light, coffee * light
        if kind == "hide":
            picture[:, left:right], whole[:, left:right] = tray, False
        small = cv2.resize(np.clip(picture, 0, 255), (WIDTH, HEIGHT), interpolation=cv2.INTER_AREA)
        frames.append(np.clip(small + r.normal(0, 4, small.shape), 0, 255).astype(np.uint8))
        truth.append(whole[1::ZOOM, 1::ZOOM])
    return np.stack(frames), np.stack(truth)


H, W = HEIGHT // 2, WIDTH // 2                                # the matcher works on a 32 x 48 grid
SPOTS = torch.stack(torch.meshgrid(torch.arange(H) + .5, torch.arange(W) + .5, indexing="ij"), -1).reshape(-1, 2).to(device) * 2


def looks(frame):
    """Six numbers per place: the color nearby and the color of a wider neighborhood."""
    f = frame.astype(np.float32) / 255
    parts = [cv2.resize(cv2.GaussianBlur(f, (0, 0), s), (W, H), interpolation=cv2.INTER_AREA) for s in (1, 4)]
    return torch.from_numpy(np.concatenate(parts, 2).reshape(-1, 6)).to(device)


def shrink(mask):
    return torch.from_numpy(cv2.resize(mask.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA).ravel()).to(device)


def center(mask):
    rows, columns = np.where(mask)
    return torch.tensor([rows.mean() + .5, columns.mean() + .5], dtype=torch.float32, device=device)


def read(new_look, new_place, looks_kept, places_kept, masks_kept, sharp, near, limit):
    """Attention over the memory: shares fall with the difference in color and in position."""
    difference = torch.cdist(new_look, looks_kept) ** 2
    if new_place is not None and near:
        difference = difference + near * torch.cdist(new_place / 64, places_kept / 64) ** 2
    shares = torch.softmax(-difference / sharp, 1)
    value = shares @ masks_kept
    value[difference.min(1).values > limit] = 0               # nothing in the memory looks like this place
    return value


def with_memory(frames, first, keep, sharp, near, limit, seen=None):
    """keep = "first", "last" or "first + last 6". Frames answered "not visible" are not stored.
    Positions are measured from the cup: from its center in the stored frame, and from the center last answered.
    After "not visible" the position is not used until the cup is found again."""
    seen = seen or [looks(f) for f in frames]
    memory = [(seen[0], SPOTS - center(first), shrink(first))]
    answers, last = [first], center(first)
    for look in seen[1:]:
        kept = {"first": memory[:1], "last": memory[-1:], "first + last 6": memory[:1] + memory[1:][-6:]}[keep]
        value = read(look, None if last is None else SPOTS - last, *(torch.cat(p) for p in zip(*kept)), sharp, near, limit)
        big = cv2.resize(value.reshape(H, W).cpu().numpy(), (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR)
        mask = big > .5
        if mask.sum() < 20:
            mask, last = np.zeros_like(mask), None            # the answer is "not visible"
        else:
            last = center(mask)
            memory.append((look, SPOTS - last, shrink(mask)))
        answers.append(mask)
    return np.stack(answers)


def cut_out(frames, first, near, limit):
    """Move the first cup's own pixels to the place where they fit best."""
    rows, columns = np.where(first)
    y, x, y2, x2 = rows.min(), columns.min(), rows.max() + 1, columns.max() + 1
    piece, shape = frames[0][y:y2, x:x2], first[y:y2, x:x2]
    answers, last = [first], (y, x)
    for frame in frames[1:]:
        miss = cv2.matchTemplate(frame, piece, cv2.TM_SQDIFF, mask=np.repeat(shape[..., None], 3, 2).astype(np.uint8))
        miss = miss / (shape.sum() * 255 ** 2)
        if last is not None:
            r, c = np.mgrid[:miss.shape[0], :miss.shape[1]]
            miss = miss + near * ((r - last[0]) ** 2 + (c - last[1]) ** 2) / 64 ** 2
        r, c = np.unravel_index(miss.argmin(), miss.shape)
        mask = np.zeros_like(first)
        if miss.min() < limit:
            mask[r:r + shape.shape[0], c:c + shape.shape[1]] = shape
            last = r, c
        else:
            last = None
        answers.append(mask)
    return np.stack(answers)


METHODS = {"copy the first mask": lambda f, m: np.stack([m] * len(f)), "cut-out": cut_out,
           **{k: (lambda f, m, k=k, **s: with_memory(f, m, k, **s)) for k in ("first", "last", "first + last 6")}}
METHODS["the same, no position"] = METHODS["first + last 6"]
NEAR = (0., .1, .3, 1., 3., 10.)
CHOICES = {"cut-out": [dict(near=n, limit=l) for n, l in product(NEAR, (.01, .02, .04, .08, .16, .32))],
           "memory": [dict(sharp=s, near=n, limit=l) for s, n, l in product((.0003, .001, .003, .01), NEAR, (.03, .1, .3))]}


def score(answers, truth):
    """IoU while visible; the same in the last three frames; share of hidden frames answered with nothing."""
    pairs = list(zip(answers[1:], truth[1:]))
    seen = [iou(a, b) for a, b in pairs if b.any()]
    end = [iou(a, b) for a, b in pairs[-3:] if b.any()]
    hidden = [float(not a.any()) for a, b in pairs if not b.any()]
    return np.mean(seen), np.mean(end) if end else np.nan, np.mean(hidden) if hidden else np.nan, np.mean(seen + hidden)


if __name__ == "__main__":
    what, seed, each = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    clips = {k: [clip(k, np.random.default_rng([seed, n, i])) for i in range(each)] for n, k in enumerate(KINDS)}
    if what == "tune":
        chosen = {"copy the first mask": {}}
        seen = {id(f): [looks(x) for x in f] for c in clips.values() for f, _ in c}
        for name, method in list(METHODS.items())[1:-1]:
            extra = (lambda f: {}) if name == "cut-out" else (lambda f: dict(seen=seen[id(f)]))
            tried = [(np.mean([score(method(f, t[0], **s, **extra(f)), t)[3] for c in clips.values() for f, t in c]), s)
                     for s in CHOICES.get(name, CHOICES["memory"])]
            best, chosen[name] = max(tried, key=lambda x: x[0])
            print(f"{name:16} {best:.3f} with {chosen[name]}  ({len(tried)} settings tried)", flush=True)
        chosen["the same, no position"] = {**chosen["first + last 6"], "near": 0.}
        json.dump(chosen, open("follow-settings.json", "w"), indent=1)
        sys.exit()
    chosen = json.load(open("follow-settings.json"))
    results = {m: {k: np.array([score(METHODS[m](f, t[0], **chosen[m]), t) for f, t in c]) for k, c in clips.items()} for m in METHODS}
    print(f"{each} clips of each kind, hidden frames per 'hide' clip: {np.mean([(~t.any((1, 2))).sum() for _, t in clips['hide']]):.1f}")
    for column, title in enumerate(("IoU while the cup is visible", "IoU in the last three frames", "hidden frames answered with nothing")):
        print(f"\n{title:36}" + "".join(f"{k:>8}" for k in KINDS))
        for m in METHODS:
            print(f"{m:36}" + "".join("       -" if np.isnan(v[:, column]).all() else f"{np.nanmean(v[:, column]):8.3f}" for v in results[m].values()))
    print("\ndifference in IoU while visible, 95% interval from drawing the clips again")
    r = np.random.default_rng(0)
    for a, b in (("first + last 6", "first"), ("first + last 6", "last"), ("first + last 6", "cut-out")):
        for k in KINDS:
            d = results[a][k][:, 0] - results[b][k][:, 0]
            low, high = np.quantile(d[r.integers(each, size=(2000, each))].mean(1), [.025, .975])
            print(f"{a} minus {b}, {k:6} {d.mean():+.3f} [{low:+.3f}, {high:+.3f}]")
    json.dump({m: {k: v.tolist() for k, v in by.items()} for m, by in results.items()}, open(f"follow-{what}.json", "w"))
