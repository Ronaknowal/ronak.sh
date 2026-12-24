"""Old methods for the same prompts: grow a region, draw a disc, fill a box, GrabCut.
They get the same care as the network: every setting is chosen on the 300 validation tables.

    python simple.py            chooses the settings and writes simple-settings.json
"""
import json
from itertools import combinations

import cv2
import numpy as np

import cups

ROWS, COLUMNS = np.mgrid[:cups.SIDE, :cups.SIDE]
TOLERANCES = list(range(8, 100, 4)) + list(range(100, 201, 10))
RADII = list(range(1, 25))


def prepare(picture, smooth, space):
    """Smooth the picture a little if asked, and change to a color space."""
    if smooth:
        picture = cv2.bilateralFilter(picture, 5, 40, 3)
    if space == "Lab":
        return cv2.cvtColor(picture.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    return picture.astype(np.float32)


def fill_holes(mask):
    outside = np.pad(~mask, 1, constant_values=True).astype(np.uint8)
    cv2.floodFill(outside, None, (0, 0), 0)                      # everything reachable from the border
    return mask | outside[1:-1, 1:-1].astype(bool)


def grow(prepared, row, column, tolerance):
    """All pixels connected to the click whose color is within `tolerance` of the color at the click."""
    near = prepared[max(row - 1, 0):row + 2, max(column - 1, 0):column + 2].reshape(-1, 3)
    alike = np.linalg.norm(prepared - np.median(near, 0), axis=2) <= tolerance
    alike[row, column] = True
    _, pieces = cv2.connectedComponents(alike.astype(np.uint8), connectivity=4)
    return fill_holes(pieces == pieces[row, column])


def disc(row, column, radius):
    return np.hypot(ROWS - row, COLUMNS - column) <= radius


def box_of(mask):
    rows, columns = np.where(mask)
    return columns.min(), rows.min(), columns.max() + 1, rows.max() + 1       # edge coordinates


def fill_box(picture, box):
    x1, y1, x2, y2 = box
    return (COLUMNS >= x1) & (COLUMNS < x2) & (ROWS >= y1) & (ROWS < y2)


def fill_ellipse(picture, box):
    x1, y1, x2, y2 = box
    return ((COLUMNS + .5 - (x1 + x2) / 2) / (x2 - x1)) ** 2 + ((ROWS + .5 - (y1 + y2) / 2) / (y2 - y1)) ** 2 <= .25


def grabcut(picture, box, rounds, margin):
    """GrabCut outside the box is table; inside it is decided by two color mixtures and by edges."""
    x1, y1, x2, y2 = box
    x1, y1, x2, y2 = max(x1 - margin, 0), max(y1 - margin, 0), min(x2 + margin, cups.SIDE), min(y2 + margin, cups.SIDE)
    marks = np.full((cups.SIDE, cups.SIDE), cv2.GC_BGD, np.uint8)
    marks[y1:y2, x1:x2] = cv2.GC_PR_FGD
    if (marks == cv2.GC_BGD).sum() < 10:
        return fill_box(picture, box)
    cv2.setRNGSeed(0)
    try:
        cv2.grabCut(picture, marks, None, np.zeros((1, 65)), np.zeros((1, 65)), rounds, cv2.GC_INIT_WITH_MASK)
    except cv2.error:
        return fill_box(picture, box)
    mask = (marks == cv2.GC_FGD) | (marks == cv2.GC_PR_FGD)
    return mask if mask.any() else fill_box(picture, box)


def choose_settings(tables, clicks):
    """One tolerance for 'closest valid', one for 'wanted', three for 'best of three'; the same for discs."""
    several = np.array([len(c["valid"]) > 1 for c in clicks])
    best, found = {}, {}
    for smooth in (True, False):
        for space in ("RGB", "Lab"):
            ready = [prepare(t[0], smooth, space) for t in tables]
            all_iou = [np.array([[cups.iou(grow(ready[c["table"]], c["row"], c["column"], t), v) for v in c["valid"]]
                                 for t in TOLERANCES]) for c in clicks]
            found[f"smooth={smooth}, {space}"] = pick(all_iou, several, TOLERANCES, best, dict(smooth=smooth, space=space), "grow")
    all_iou = [np.array([[cups.iou(disc(c["row"], c["column"], r), v) for v in c["valid"]] for r in RADII]) for c in clicks]
    found["discs"] = pick(all_iou, several, RADII, best, {}, "disc")
    scores = {}
    for rounds in (1, 2, 5, 8):
        for margin in (0, 1, 2):
            scores[rounds, margin] = np.mean([cups.iou(grabcut(tables[c["table"]][0], box_of(v), rounds, margin), v)
                                              for c in clicks for v in c["valid"]])
    rounds, margin = max(scores, key=scores.get)
    best["grabcut"] = dict(rounds=rounds, margin=margin, score=scores[rounds, margin])
    return best, found, scores


def pick(all_iou, several, values, best, how, name):
    closest = np.array([a.max(1) for a in all_iou])
    wanted = np.array([a.mean(1) for a in all_iou])
    mine = [a for a, s in zip(all_iou, several) if s]               # clicks with two or three meanings
    wishes = np.concatenate(mine, 1)                                # settings x (click, wish)
    weight = np.concatenate([np.full(a.shape[1], 1 / a.shape[1]) for a in mine]) / len(mine)
    triples = {t: wishes[list(t)].max(0) @ weight for t in combinations(range(len(values)), 3)}
    triple = max(triples, key=triples.get)
    line = dict(closest=(values[closest.mean(0).argmax()], closest.mean(0).max()),
                wanted=(values[wanted.mean(0).argmax()], wanted.mean(0).max()),
                three=([values[i] for i in triple], triples[triple]))
    for key, (value, score) in line.items():
        if score > best.get(f"{name} {key}", dict(score=-1))["score"]:
            best[f"{name} {key}"] = dict(value=value, score=float(score), **how)
    return line


if __name__ == "__main__":
    tables = [cups.table(31, i) for i in range(300)]
    clicks = cups.one_click_per_part(tables, 31)
    best, found, scores = choose_settings(tables, clicks)
    print(f"{len(tables)} validation tables, {len(clicks)} clicks")
    for how, line in found.items():
        print(f"{how:18}", "  ".join(f"{k}: {v} -> {s:.3f}" for k, (v, s) in line.items()))
    print("GrabCut (rounds, margin):", "  ".join(f"{k} {v:.3f}" for k, v in scores.items()))
    with open("simple-settings.json", "w") as f:
        json.dump(best, f, indent=1)
    print("chosen:", *(f"  {k}: {v}" for k, v in best.items()), sep="\n")
