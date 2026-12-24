"""Drawings of a small shelf: three objects in three of four places.

Every shape has a usual color. `habit` is the chance that an object wears it;
otherwise it wears one of the other five, all equally likely. habit = 1/6 means no habit.
Colors are drawn for each object alone, so two objects may share a color.
"""
import math

import numpy as np
from PIL import Image, ImageDraw

SHAPES = ["circle", "square", "triangle", "star", "cross", "heart"]
COLORS = ["red", "blue", "yellow", "white", "black", "purple"]      # usual color of SHAPES[i] is COLORS[i]
NOT_SHOWN = 6
RGB = [(220, 50, 40), (50, 90, 220), (240, 210, 40), (250, 250, 250), (15, 15, 15), (150, 50, 180)]
SIZE, BIG = 48, 4                                                    # pixels, and how much larger we draw first


def outline(shape):
    """Corner points round (0, 0), scaled so that every shape covers the same area."""
    turn = [math.radians(a) for a in range(-90, 270, 5)]
    if shape == 0:
        p = [(math.cos(a), math.sin(a)) for a in turn]
    elif shape == 1:
        p = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    elif shape == 2:
        p = [(math.cos(math.radians(a)), math.sin(math.radians(a))) for a in (-90, 30, 150)]
    elif shape == 3:
        p = [((1, .45)[k % 2] * math.cos(math.radians(36 * k - 90)), (1, .45)[k % 2] * math.sin(math.radians(36 * k - 90))) for k in range(10)]
    elif shape == 4:
        p = [(-1, -3), (1, -3), (1, -1), (3, -1), (3, 1), (1, 1), (1, 3), (-1, 3), (-1, 1), (-3, 1), (-3, -1), (-1, -1)]
    else:
        p = [(16 * math.sin(a) ** 3, -(13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in turn]
    p = np.array(p, float)
    x, y = p.T
    area = abs((x * np.roll(y, -1) - y * np.roll(x, -1)).sum()) / 2
    return p * math.sqrt(88 / area)


OUTLINES = [outline(i) for i in range(6)]


def make(n, habit, seed, absent=0.0):
    """n drawings as numbers, with one question each. Places and shapes do not depend on `habit`."""
    place, paint = np.random.default_rng([seed, 1]), np.random.default_rng([seed, 2])
    rows = []
    for _ in range(n):
        objects = []
        for corner, shape in zip(place.permutation(4)[:3], place.permutation(6)[:3]):
            objects.append([int(shape), int(corner), *place.uniform(-2, 2, 2), place.uniform(.85, 1.15), place.uniform(-15, 15)])
        for o in objects:
            usual = o[0]
            o.append(usual if paint.random() < habit else int(paint.choice([c for c in range(6) if c != usual])))
        shown = [o[0] for o in objects]
        missing = place.random() < absent
        asked = int(place.choice([s for s in range(6) if s not in shown] if missing else shown))
        answer = NOT_SHOWN if missing else next(o[6] for o in objects if o[0] == asked)
        rows.append({"grey": int(place.integers(90, 171)), "objects": objects, "asked": asked, "answer": answer})
    return rows


def draw(row, cover=False, blank=False):
    """The picture, 48 x 48. cover: the asked object gets grey stripes instead of its color. blank: no objects."""
    big = SIZE * BIG
    im = Image.new("RGB", (big, big), (row["grey"],) * 3)
    for shape, corner, dx, dy, scale, turn, color in [] if blank else row["objects"]:
        a = math.radians(turn)
        p = OUTLINES[shape] * scale @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
        p = (p + [12 + 24 * (corner % 2) + dx, 12 + 24 * (corner // 2) + dy]) * BIG
        points = [tuple(q) for q in p]
        if cover and shape == row["asked"]:
            mask = Image.new("L", im.size, 0)
            ImageDraw.Draw(mask).polygon(points, fill=255)
            yy, xx = np.mgrid[:big, :big]
            stripes = np.where(((xx + yy) // 8) % 2 == 0, 70, 200).astype(np.uint8)
            im.paste(Image.fromarray(np.stack([stripes] * 3, -1)), mask=mask)
        else:
            ImageDraw.Draw(im).polygon(points, fill=RGB[color])
    return np.asarray(im.resize((SIZE, SIZE), Image.BOX))


def pictures(rows, **how):
    return np.stack([draw(r, **how) for r in rows])
