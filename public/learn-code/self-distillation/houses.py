"""Draws an old town: house fronts of 16 x 16 pixels, three colours.

Every house has six independent yes/no properties and its own paint and size. A photograph adds
a place in the frame, a colour of the light, a brightness and noise. The same number always gives the same town.
"""
from functools import lru_cache
import numpy as np

SIZE = 16
PROPERTIES = ["brick", "gable", "shutters", "balcony", "door left", "awning"]
ROWS, COLUMNS = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
edge = lambda t: 1 / (1 + np.exp(-3 * np.clip(t, -8, 8)))


def box(x, y, cx, cy, a, b):
    """1 inside the box, 0 outside, with an edge about one pixel wide."""
    return edge(x - cx + a) * edge(cx + a - x) * edge(y - cy + b) * edge(cy + b - y)


class Houses:
    def __init__(self, count, seed):
        rng = np.random.default_rng(seed)
        self.has = rng.integers(0, 2, (count, 6))              # rows: houses, columns: PROPERTIES
        self.paint = rng.uniform(-.07, .07, (count, 3))
        self.size = rng.uniform(-.4, .4, count)

    def photograph(self, which, rng, shift=1.5, cast=.2, light=.3, noise=.05):
        """One photograph of each house in `which`: a table with 768 numbers per row."""
        n = len(which)
        one = lambda reach: rng.uniform(-reach, reach, n)[:, None, None]
        x, y = COLUMNS - 7.5 - one(shift), ROWS - 7.5 - one(shift)
        brick, gable, shutters, balcony, left, awning = self.has[which].T[:, :, None, None].astype(np.float32)
        w = 4.6 + self.size[which][:, None, None]
        colour = lambda c: np.reshape(np.array(c, np.float32), (1, 3, 1, 1))
        picture = np.broadcast_to(colour([.42, .47, .52]), (n, 3, SIZE, SIZE)).copy()        # the sky

        def put(cover, c):
            nonlocal picture
            picture = picture * (1 - cover[:, None]) + c * cover[:, None]

        wall = np.where(brick[:, None] > 0, colour([.6, .32, .24]), colour([.6, .56, .42])) + self.paint[which][:, :, None, None]
        flat = box(x, y, 0, -3.8, w + .5, .8)
        steep = edge(y + 7) * edge(-3.2 - y) * edge((y + 7) * w / 3.6 + .3 - np.abs(x))
        put(box(x, y, 0, 1.6, w, 5), wall)
        put(gable * steep + (1 - gable) * flat, colour([.24, .2, .22]))
        for side in (-2.3, 2.3):
            put(shutters * box(x, y, side, -.8, 1.7, 1.1), colour([.2, .36, .34]))
            put(box(x, y, side, -.8, .8, 1.1), colour([.14, .17, .22]))
        put(balcony * box(x, y, 0, 1.2, 3.9, .5), colour([.86, .86, .84]))
        door = np.where(left > 0, -2.2, 2.2)
        put(box(x, y, door, 4.6, 1, 2), colour([.16, .12, .1]))
        put(awning * box(x, y, -door, 3.1, 1.7, .7), colour([.85, .7, .25]))
        picture = picture * (1 + rng.uniform(-cast, cast, (n, 3, 1, 1))) * (1 + rng.uniform(-light, light, (n, 1, 1, 1)))
        picture = picture + rng.normal(0, noise, picture.shape)
        return (picture * 3 - 1).astype(np.float32).reshape(n, -1)


@lru_cache(maxsize=12)
def town(number, shift=1.5, houses=2000, photographs=8, labelled=1500, asked=1500):
    """pool: photographs without labels, houses x photographs x 768.
    train and test: one photograph each of other houses, with their properties."""
    rng = np.random.default_rng([number, 1])
    pool = Houses(houses, [number, 2])
    out = {"pool": np.stack([pool.photograph(np.arange(houses), rng, shift) for _ in range(photographs)], 1)}
    for name, n, k in (("train", labelled, 3), ("test", asked, 4)):
        some = Houses(n, [number, k])
        out[name] = {"x": some.photograph(np.arange(n), rng, shift), "has": some.has}
    return out


def as_pictures(x):
    return np.clip((x.reshape(-1, 3, SIZE, SIZE).transpose(0, 2, 3, 1) + 1) / 3, 0, 1)


def measurements(x):
    """The hand rule, written before any training: find the house by its dark door, windows and roof against the sky,
    then compare brightness and colour at the places where the parts are drawn. Nine numbers."""
    p = ((x + 1) / 3).reshape(-1, 3, SIZE, SIZE).astype(float)
    p = p / np.median(p[:, :, :, [0, 1, 14, 15]].reshape(len(p), 3, -1), 2)[:, :, None, None]      # the sky tells the light
    differs = np.clip(np.abs(p - 1).max(1) - .25, 0, None)
    along = np.arange(SIZE, dtype=float)
    column, row = differs.sum(1), differs.sum(2)
    cx = (column * along).sum(1) / column.sum(1)
    cum = np.cumsum(row, 1) / row.sum(1, keepdims=True)
    bottom = np.array([np.interp(.97, c, along) for c in cum]) - 6.2
    X, Y = along[None, None] - cx[:, None, None], along[None, :, None] - bottom[:, None, None]

    def at(x0, y0, a, b, channels=(0, 1, 2)):
        k = np.exp(-((X - x0) / a) ** 4 - ((Y - y0) / b) ** 4)
        return (p[:, list(channels)].mean(1) * k).sum((1, 2)) / k.sum((1, 2))

    wall = lambda c: at(0, 1.6, 4.4, 4.6, (c,))
    return np.stack([wall(0) / wall(1), at(0, -5.4, 1.2, .8), at(3.6, -4, .8, .8) + at(-3.6, -4, .8, .8),
                     at(0, -.8, .5, 1), at(3.6, -.8, .5, 1) + at(-3.6, -.8, .5, 1), at(0, 1.2, 3.6, .5),
                     at(-2.2, 5.2, .8, 1.2) - at(2.2, 5.2, .8, 1.2),
                     at(-2.2, 3.1, 1.2, .6, (0, 1)) - at(-2.2, 3.1, 1.2, .6, (2,)), at(2.2, 3.1, 1.2, .6, (0, 1)) - at(2.2, 3.1, 1.2, .6, (2,))], 1)
