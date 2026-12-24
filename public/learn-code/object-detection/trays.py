"""Draw canteen trays seen from above, with an exact box for every cup, plate and spoon.

Boxes are [x1, y1, x2, y2] in edge coordinates: x to the right, y down, (0, 0) at the outer
top-left corner of the picture. They come from the drawn outlines, so there are no labelling errors.

    python trays.py            count objects and overlaps, write trays-sheet.png
"""
import cv2
import numpy as np

NAMES = ["cup", "plate", "spoon"]
CUP, PLATE, SPOON = 0, 1, 2
SIDE = 128  # pictures are 128 x 128


def surface(rng, side, checked=False):
    """A plain, striped or cloudy table. The checked cloth is kept for a test of new surfaces."""
    if checked:
        dark, light = rng.uniform(60, 110), rng.uniform(150, 220)
        square = rng.integers(24, 56)
        y, x = np.mgrid[:side, :side]
        cells = ((x // square + y // square) % 2)[..., None]
        return np.where(cells, light, dark).astype(np.float32) * np.ones(3, np.float32)
    tints = [[1.13, .98, .84], [1, 1, 1], [.9, .97, 1.12], [1.15, .97, .78]]
    colour = rng.uniform(70, 205) * np.array(tints[rng.integers(4)]) + rng.normal(0, 3, 3)
    table = np.ones((side, side, 3), np.float32) * colour
    kind = rng.integers(3)
    if kind == 1:
        x = np.linspace(0, 1, side)
        height = rng.uniform(4, 14)
        wave = np.sin(2 * np.pi * (x * rng.uniform(3, 9) + rng.uniform())) * height
        table += wave[:, None, None] if rng.random() < .5 else wave[None, :, None]
    if kind == 2:
        clouds = rng.normal(0, 1, (9, 9)).astype(np.float32)
        table += cv2.resize(clouds, (side, side), interpolation=cv2.INTER_CUBIC)[..., None] * 10
    return table


def outline(kind, centre, size, angle):
    """The polygons that make up one object."""
    t = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    ring = np.c_[np.cos(t), np.sin(t)]
    if kind == PLATE:
        parts = [ring * size / 2]
    elif kind == CUP:
        r = size / 2
        parts = [ring * r, np.array([[.8, -.18], [1.5, -.18], [1.5, .18], [.8, .18]]) * r]
    else:
        parts = [np.c_[np.cos(t) * size * .15 + size * .35, np.sin(t) * size * .08],
                 np.array([[-.5, -.035], [.25, -.03], [.25, .03], [-.5, .035]]) * size]
    turn = np.array([[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]])
    return [p @ turn.T + centre for p in parts]


def box_of(parts):
    points = np.concatenate(parts)
    return np.r_[points.min(0), points.max(0)]


def mask_of(parts, side):
    m = np.zeros((side, side), np.uint8)
    for p in parts:
        cv2.fillPoly(m, [np.round((p - .5) * 16).astype(np.int32)], 1, cv2.LINE_8, 4)
    return m.astype(bool)


def paint(img, kind, centre, size, angle, colour, rng, zoom, drink):
    parts = outline(kind, centre, size, angle)

    def fill(points, value):
        cv2.fillPoly(img, [np.round((points * zoom - .5) * 16).astype(np.int32)],
                     [float(v) for v in value], cv2.LINE_AA, 4)

    for p in parts:  # shadow
        row, col = (int(np.clip(centre[i] * zoom, 0, img.shape[0] - 1)) for i in (1, 0))
        fill(p + size * .03 + .6, img[row, col] * .55)
    for p in parts[::-1]:
        fill(p, colour)
    disc = parts[0]
    if kind == PLATE:
        fill((disc - centre) * .68 + centre, colour * .86)
        fill((disc - centre) * .62 + centre, colour)
    if kind == CUP:
        fill((disc - centre) * .82 + centre, colour * .6)
        depth = rng.uniform(.35, 1.)
        empty = rng.random() < .5 or not drink
        fill((disc - centre) * .74 + centre, colour * .95 if empty else np.array([150, 88, 48]) * depth)
    if kind == SPOON:
        fill((disc - disc.mean(0)) * .7 + disc.mean(0), colour * .8)


def draw_size(rng, kind, scale, same_size):
    if same_size:
        return scale * rng.uniform(24, 50)
    low, high = {CUP: (15, 36), PLATE: (22, 54), SPOON: (24, 56)}[kind]
    return scale * rng.uniform(low, high)


def scene(rng, count=(0, 8), scale=1., checked=False, same_size=False, drink=True, side=SIDE):
    """One picture, its boxes and its classes. Objects may touch but hardly cover each other,
    except that a cup may stand on a plate."""
    objects, masks = [], []
    wanted = rng.integers(count[0], count[1] + 1)

    def add(kind, centre, size, angle, on=None):
        parts = outline(kind, centre, size, angle)
        box = box_of(parts)
        if box.min() < 1 or box.max() > side - 1:
            return False
        m = mask_of(parts, side)
        for j, other in enumerate(masks):
            if j != on and (m & other).sum() > .02 * min(m.sum(), other.sum()):
                return False
        objects.append((kind, centre, size, angle, box))
        masks.append(m)
        return True

    tries = 0
    while len(objects) < wanted and tries < 300:
        tries += 1
        kind = int(rng.choice([PLATE, CUP, SPOON], p=[.33, .27, .4]))
        size = draw_size(rng, kind, scale, same_size)
        angle = rng.uniform(0, 2 * np.pi)
        centre = rng.uniform(4, side - 4, 2)
        if not add(kind, centre, size, angle):
            continue
        first = len(objects) - 1
        if kind == PLATE and rng.random() < .5 and len(objects) < wanted:  # a cup on its plate
            for _ in range(10):
                if add(CUP, centre + rng.normal(0, 1.5, 2), size * rng.uniform(.45, .6),
                       rng.uniform(0, 2 * np.pi), on=first):
                    break
        if kind == SPOON and rng.random() < .35 and len(objects) < wanted:  # a second spoon beside it
            across = np.array([-np.sin(angle), np.cos(angle)])
            for way in rng.permutation([-1, 1]):
                turned = rng.random() < .5  # head to tail lies closer than side by side
                gap = rng.uniform(.125, .2) if turned else rng.uniform(.18, .27)
                if add(SPOON, centre + across * way * size * gap, size * rng.uniform(.97, 1.03),
                       angle + np.pi * turned + rng.normal(0, .03)):
                    break

    zoom = 2
    img = surface(rng, side * zoom, checked)
    for kind, centre, size, angle, _ in objects:  # every class takes its colour from the same rule
        if rng.random() < .55:
            colour = rng.uniform(150, 250) * np.ones(3) + rng.normal(0, 12, 3)
        else:
            colour = rng.uniform(40, 250, 3)
        if colour[1] >= max(colour[0], colour[2]):
            colour = colour[[1, 0, 2]] if rng.random() < .5 else colour[[0, 2, 1]]
        paint(img, kind, centre, size, angle, np.clip(colour, 0, 255), rng, zoom, drink)
    img = cv2.resize(np.clip(img, 0, 255).astype(np.float32), (side, side), interpolation=cv2.INTER_AREA)
    img = img * rng.uniform(.75, 1.15) + rng.normal(0, rng.uniform(1, 6), img.shape)
    boxes = np.array([o[4] for o in objects], np.float32).reshape(-1, 4)
    kinds = np.array([o[0] for o in objects], np.int64)
    return np.clip(img, 0, 255).astype(np.uint8), boxes, kinds


def make(n, seed, **options):
    """n scenes. Scene i depends only on (seed, i), so no scene is shared between seeds."""
    scenes = [scene(np.random.default_rng([seed, i]), **options) for i in range(n)]
    return np.stack([s[0] for s in scenes]), [s[1] for s in scenes], [s[2] for s in scenes]


def overlaps(a, b):
    """IoU of every box in a with every box in b (boxes.py explains it)."""
    low = np.maximum(a[:, None, :2], b[None, :, :2])
    high = np.minimum(a[:, None, 2:], b[None, :, 2:])
    shared = np.clip(high - low, 0, None).prod(2)
    area = lambda q: (q[:, 2] - q[:, 0]) * (q[:, 3] - q[:, 1])
    return shared / (area(a)[:, None] + area(b)[None] - shared)


if __name__ == "__main__":
    images, boxes, kinds = make(500, seed=2)
    all_kinds = np.concatenate(kinds)
    print(f"500 scenes, {len(all_kinds)} objects, {sum(len(b) == 0 for b in boxes)} empty trays")
    print("share of objects:", {n: round(float((all_kinds == k).mean()), 3) for k, n in enumerate(NAMES)})
    pairs = []
    for b, k in zip(boxes, kinds):
        i, j = np.triu_indices(len(b), 1)
        same = k[i] == k[j]
        pairs += overlaps(b, b)[i[same], j[same]].tolist() if len(b) > 1 else []
    pairs = np.array(pairs)
    for limit in (.3, .4, .5, .6):
        print(f"pairs of one class with IoU above {limit}: {(pairs > limit).sum()}")
    print(f"largest: {pairs.max():.2f}")
    tiles = [cv2.resize(x, (256, 256), interpolation=cv2.INTER_CUBIC) for x in images[:12]]
    sheet = np.vstack([np.hstack(tiles[i:i + 6]) for i in (0, 6)])
    cv2.imwrite("trays-sheet.png", sheet[..., ::-1])
