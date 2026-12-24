"""Draw small café tables from above, and list what a click on them could mean.

A picture is 64 x 64 pixels. Every object is a list of parts from the outside in:
a cup is [china], [china, coffee] or [china, coffee, foam]; a plate or spoon has one part.
Run it to see one picture in letters and the checks for giveaways.
"""
import colorsys
import sys

import cv2
import numpy as np

SIDE, ZOOM = 64, 3                       # draw three times larger, then shrink
BIG = SIDE * ZOOM
ANGLES = np.linspace(0, 2 * np.pi, 48, endpoint=False)
RING = np.c_[np.cos(ANGLES), np.sin(ANGLES)]
PLACES = ("china", "coffee", "foam", "plate", "spoon")


def color(r):
    """A random color without greens and olives (they are hard to tell from reds for many readers)."""
    hue = r.uniform(-20, 30) if r.random() < .5 else r.uniform(215, 320)
    rgb = colorsys.hsv_to_rgb(hue % 360 / 360, r.uniform(0, .85), r.uniform(.25, .95))
    return np.array(rgb) * 255


def color_away_from(r, others, distance=45):
    for _ in range(500):
        c = color(r)
        if all(np.linalg.norm(c - o) > distance for o in others):
            return c
    raise RuntimeError("no color found")


def fill(points):
    """Mask of a polygon given in edge coordinates (x, y)."""
    m = np.zeros((BIG, BIG), np.uint8)
    cv2.fillPoly(m, [np.round((points * ZOOM - .5) * 16).astype(np.int32)], 1, cv2.LINE_8, 4)
    return m.astype(bool)


def stripes(r, strength):
    y, x = (np.mgrid[:BIG, :BIG] + .5) / ZOOM
    a, period, start = r.uniform(0, np.pi), r.uniform(4, 9), r.uniform(0, 2 * np.pi)
    return strength * np.sign(np.sin(2 * np.pi * (x * np.cos(a) + y * np.sin(a)) / period + start))


def one_table(r, patterned):
    table = color(r)
    picture = np.ones((BIG, BIG, 3)) * table
    if patterned:
        picture += stripes(r, r.uniform(8, 18))[..., None]
    ids = np.zeros((BIG, BIG), np.int32)
    objects, placed, number, wanted = [], [], 0, int(r.integers(2, 5))
    for _ in range(40):
        if len(objects) == wanted:
            break
        kind = str(r.choice(["cup", "cup", "plate", "spoon"]))
        size = r.uniform(24, 44) if kind == "spoon" else r.uniform(18, 34)
        center, a = r.uniform(size * .45, SIDE - size * .45, 2), r.uniform(0, 2 * np.pi)
        turn = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
        if any(np.hypot(*(center - c)) < (size + s) * .5 for c, s in placed):
            continue
        base = color_away_from(r, [table])
        if kind == "spoon":
            bowl = np.c_[np.cos(ANGLES) * .15 + .35, np.sin(ANGLES) * .085]
            handle = np.array([[-.5, -.035], [.25, -.03], [.25, .03], [-.5, .035]])
            parts = [(fill(bowl * size @ turn + center) | fill(handle * size @ turn + center), base)]
        elif kind == "plate":
            parts = [(fill(RING * size / 2 + center), base)]
        else:
            handle = np.array([[.8, -.2], [1.45, -.2], [1.45, .2], [.8, .2]])
            parts = [(fill(RING * size / 2 + center) | fill(handle * size / 2 @ turn + center), base)]
            levels, inner = int(r.integers(1, 4)), r.uniform(.62, .82)
            if levels > 1:
                coffee = color_away_from(r, [base])
                parts.append((fill(RING * size / 2 * inner + center), coffee))
            if levels > 2:
                shift = r.uniform(-.2, .2, 2) * size / 2 * inner
                foam = RING * size / 2 * inner * r.uniform(.35, .65) + center + shift
                parts.append((fill(foam), color_away_from(r, [coffee])))
        members = []
        for mask, paint in parts:
            number += 1
            members.append(number)
            ids[mask], picture[mask] = number, paint
            if patterned:
                y, x = np.mgrid[:BIG, :BIG] / BIG
                light = r.uniform(-60, 60) * (x - center[0] / SIDE) + r.uniform(-60, 60) * (y - center[1] / SIDE)
                picture[mask] += (stripes(r, r.uniform(12, 30)) + light)[mask][:, None]
        objects.append((kind, members))
        placed.append((center, size))
    small = cv2.resize(np.clip(picture, 0, 255), (SIDE, SIDE), interpolation=cv2.INTER_AREA)
    small = np.clip(small + r.normal(0, 4, small.shape), 0, 255).astype(np.uint8)
    return small, ids[1::ZOOM, 1::ZOOM], objects


def table(seed, index):
    """Picture `index` of a set. Even numbers are plain, odd numbers are patterned.
    A picture is drawn again if any part shows fewer than 12 pixels."""
    r = np.random.default_rng([seed, index])
    while True:
        picture, ids, objects = one_table(r, index % 2 == 1)
        if all((ids == p).sum() >= 12 for _, members in objects for p in members):
            return picture, ids, objects


def place_name(kind, depth):
    return ("china", "coffee", "foam")[depth] if kind == "cup" else kind


def valid_masks(ids, objects, row, column):
    """Our written rule: the part under the click with everything inside it,
    or any larger part of the same object with everything inside it. Smallest first."""
    part = ids[row, column]
    for kind, members in objects:
        if part in members:
            depth = members.index(part)
            return place_name(kind, depth), [np.isin(ids, members[d:]) for d in range(depth, -1, -1)]
    return "table", []


def one_click_per_part(tables, seed):
    """The pixel is drawn before anybody has a wish, so it cannot reveal the wish."""
    r, clicks = np.random.default_rng(seed), []
    for number, (_, ids, objects) in enumerate(tables):
        for _, members in objects:
            for part in members:
                pixels = np.argwhere(ids == part)
                row, column = pixels[r.integers(len(pixels))]
                place, masks = valid_masks(ids, objects, row, column)
                clicks.append(dict(table=number, row=int(row), column=int(column), place=place,
                                   patterned=number % 2 == 1, valid=masks))
    return clicks


def iou(a, b):
    either = (a | b).sum()
    return float((a & b).sum() / either) if either else 1.0


if __name__ == "__main__":
    picture, ids, objects = table(3, 0)
    letters = np.full((SIDE, SIDE), ".")
    for kind, members in objects:
        for depth, part in enumerate(members):
            letters[ids == part] = {"china": "c", "coffee": "o", "foam": "f", "plate": "p", "spoon": "s"}[place_name(kind, depth)]
    print("one picture, every second pixel")
    print("\n".join("".join(row[::2]) for row in letters[::2]))
    how_many = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    clicks = one_click_per_part([table(3, i) for i in range(how_many)], 3)
    print(f"\n{how_many} pictures, one click on every visible part: {len(clicks)} clicks")
    for place in PLACES:
        mine = [c for c in clicks if c["place"] == place]
        print(f"{place:7} {len(mine):4} clicks, {len(mine[0]['valid'])} valid masks each")
