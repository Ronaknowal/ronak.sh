"""Draw tables seen from above, with an exact class map and object numbers.

y[row, col] is the class of a pixel, ids[row, col] the number of its object (0 for table and cloth).
Everything is drawn three times too large. A pixel's class is the class at its centre, the middle of
its 3 x 3 block; its colour is the average of the block. Colours are averaged, class numbers never are.
"""
import cv2
import numpy as np

CLASSES = ("table", "cloth", "cup", "plate", "spoon")
TABLE, CLOTH, CUP, PLATE, SPOON = range(5)
THINGS = (CUP, PLATE, SPOON)
IGNORE = 255
SIDE, ZOOM = 128, 3
SIZES = {CUP: (18, 48), PLATE: (18, 48), SPOON: (26, 56)}      # cups and plates share one range
SMALLEST = 30                                                  # fewer visible pixels: ignored


def tint(rng):
    """One rule for the colour of every surface and every object."""
    if rng.random() < 0.5:
        c = rng.uniform(150, 250) + rng.normal(0, 12, 3)
    else:
        c = rng.uniform(40, 250, 3)
        if c[1] >= max(c[0], c[2]):                            # no strong greens
            c = c[[1, 0, 2]] if rng.random() < 0.5 else c[[0, 2, 1]]
    return np.clip(c, 20, 250)


def fill(img, points, value):
    """Fill a shape given in edge coordinates of the small picture."""
    cv2.fillPoly(img, [np.round((points * ZOOM - 0.5) * 16).astype(np.int32)], value, cv2.LINE_8, 4)


def surfaces(rng, side):
    big = side * ZOOM
    clouds = cv2.resize(rng.normal(0, 7, (9, 9)).astype(np.float32), (big, big), interpolation=cv2.INTER_CUBIC)
    img = tint(rng).astype(np.float32) + clouds[..., None]
    label = np.zeros((big, big), np.uint8)
    if rng.random() < 0.85:                                    # a cloth: any colour, but woven
        y, x = (np.mgrid[:big, :big].astype(np.float32) + 0.5) / ZOOM
        turn, period = rng.uniform(0, np.pi), rng.uniform(4, 7)
        cx, cy = rng.uniform(0.25, 0.75, 2) * side
        half_w, half_h = rng.uniform(0.22, 0.5, 2) * side
        u = (x - cx) * np.cos(turn) + (y - cy) * np.sin(turn)
        v = (y - cy) * np.cos(turn) - (x - cx) * np.sin(turn)
        inside = (abs(u) < half_w) & (abs(v) < half_h)
        weave = rng.uniform(10, 22) * np.sin(2 * np.pi * u / period) * np.sin(2 * np.pi * v / period)
        img[inside] = tint(rng).astype(np.float32) + weave[inside][:, None]
        label[inside] = CLOTH
    return img, label


def outline(kind, centre, size, turn):
    """The parts of an object seen from above; the first part carries the inner shape."""
    t = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    ring = np.c_[np.cos(t), np.sin(t)] * size / 2
    if kind == PLATE:
        parts = [ring]
    elif kind == CUP:
        parts = [ring, np.array([[0.8, -0.2], [1.5, -0.2], [1.5, 0.2], [0.8, 0.2]]) * size / 2]
    else:
        parts = [np.c_[np.cos(t) * 0.15 + 0.35, np.sin(t) * 0.085] * size,
                 np.array([[-0.5, -0.03], [0.25, -0.025], [0.25, 0.025], [-0.5, 0.03]]) * size]
    c, s = np.cos(turn), np.sin(turn)
    return [p @ np.array([[c, s], [-s, c]]) + centre for p in parts]


def scene(rng, side=SIDE, count=(2, 8), beside=0.5):
    """One picture, its class map and its object numbers. `beside`: how often an object is put next to another."""
    img, label = surfaces(rng, side)
    ids = np.zeros_like(label)
    placed, wanted = [], int(rng.integers(count[0], count[1] + 1))
    for _ in range(3 * wanted):
        if len(placed) == wanted:
            break
        kind = int(rng.choice(THINGS, p=[0.34, 0.34, 0.32]))
        size, centre = rng.uniform(*SIZES[kind]), rng.uniform(0, side, 2)
        near, angle, reach = rng.random() < beside, rng.uniform(0, 2 * np.pi), rng.uniform(0.3, 1.0)
        if near and placed:
            other, s = placed[rng.integers(len(placed))]
            centre = other + np.array([np.cos(angle), np.sin(angle)]) * (s + size) / 2 * reach
        parts = outline(kind, centre, size, rng.uniform(0, 2 * np.pi))
        corners = np.concatenate(parts) * ZOOM
        x0, y0 = np.clip(np.floor(corners.min(0)).astype(int) - 2, 0, None)
        x1, y1 = np.ceil(corners.max(0)).astype(int) + 6
        window = np.s_[y0:y1, x0:x1]                           # work only on this part of the picture
        new, shadow = np.zeros_like(ids), np.zeros_like(ids)
        for p in parts:
            fill(new, p, 1)
            fill(shadow, p + 1.0, 1)
        w = new[window] == 1
        if w.sum() < 9 * SMALLEST:
            continue
        under = ids[window]
        hidden = np.bincount(under[w], minlength=len(placed) + 1)[1:]
        seen = np.bincount(ids.ravel(), minlength=len(placed) + 1)[1:]
        if (hidden > 0.6 * seen).any():                        # never hide more than 60% of what is still seen
            continue
        colour = tint(rng)
        img[window][(shadow[window] == 1) & ~w] *= 0.75
        for p in reversed(parts):
            fill(img, p, colour.tolist())
        middle = parts[0].mean(0)                              # the ring is wide on a plate, narrow on a cup
        inner = {PLATE: rng.uniform(0.62, 0.74), CUP: rng.uniform(0.78, 0.88), SPOON: 0.7}[kind]
        fill(img, (parts[0] - middle) * inner + middle, (colour * rng.uniform(0.6, 0.95)).tolist())
        placed.append((centre, size))
        label[window][w] = kind
        ids[window][w] = len(placed)
    small = cv2.resize(np.clip(img, 0, 255), (side, side), interpolation=cv2.INTER_AREA)
    small = small * rng.uniform(0.7, 1.0) + rng.normal(0, rng.uniform(1, 6), small.shape)
    y, ids = label[1::ZOOM, 1::ZOOM].copy(), ids[1::ZOOM, 1::ZOOM].copy()
    for i in range(1, len(placed) + 1):
        if 0 < (ids == i).sum() < SMALLEST:                    # a sliver nobody could name
            y[ids == i], ids[ids == i] = IGNORE, 0
    return np.clip(small, 0, 255).astype(np.uint8), y, ids


def make(n, seed, **options):
    """n scenes; scene i depends only on (seed, i)."""
    made = [scene(np.random.default_rng([seed, i]), **options) for i in range(n)]
    return tuple(np.stack(part) for part in zip(*made))


PALETTE = np.array([[74, 70, 64], [150, 112, 66], [232, 170, 60], [90, 165, 235], [205, 105, 195]], np.uint8)


def paint(y):
    """A class map as a picture; ignored pixels are white."""
    return np.where((y == IGNORE)[..., None], 255, PALETTE[np.minimum(y, 4)]).astype(np.uint8)


if __name__ == "__main__":
    X, Y, ids = make(200, seed=2)
    seen = Y != IGNORE
    share = np.bincount(Y[seen], minlength=5) / seen.sum()
    number = [sum(len(np.unique(i[(y == c) & (i > 0)])) for y, i in zip(Y, ids)) for c in THINGS]
    print("200 scenes of 128 x 128 pixels, seed 2")
    print("share of the pixels:", ", ".join(f"{n} {s:.3f}" for n, s in zip(CLASSES, share)))
    print("objects:", ", ".join(f"{CLASSES[c]} {n}" for c, n in zip(THINGS, number)), f"  ignored pixels: {(~seen).sum()}")
    sheet = np.concatenate([np.concatenate([np.concatenate([X[i], paint(Y[i])], 0) for i in range(r, r + 6)], 1) for r in (0, 6)], 0)
    cv2.imwrite("scenes.png", cv2.resize(sheet, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST)[..., ::-1])
    print("wrote scenes.png")
