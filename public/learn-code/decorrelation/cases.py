"""Draws the lost-luggage office: suitcases of 16 x 16 pixels, three colours.

Every case has six independent yes/no properties and its own shade and size. A photograph adds
a place, a colour cast, a brightness and noise. The same number always gives the same office.
"""
from functools import lru_cache

import numpy as np

SIZE = 16
PROPERTIES = ["blue", "tall", "belt", "strap", "pocket", "sticker"]
ROWS, COLUMNS = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)


def soft_box(x, y, cx, cy, half_width, half_height):
    """1 inside the box, 0 outside, with an edge about one pixel wide."""
    edge = lambda t: 1 / (1 + np.exp(-3 * np.clip(t, -8, 8)))
    return (edge(x - cx + half_width) * edge(cx + half_width - x)
            * edge(y - cy + half_height) * edge(cy + half_height - y))


class Cases:
    def __init__(self, count, seed):
        rng = np.random.default_rng(seed)
        self.has = rng.integers(0, 2, (count, 6))              # rows: cases, columns: PROPERTIES
        self.shade = rng.uniform(-.06, .06, (count, 3))
        self.size = rng.uniform(-.4, .4, count)

    def photograph(self, which, rng, shift=1.5, cast=.2, light=.3, noise=.05):
        """One photograph of each case in `which`: a table with 768 numbers per row."""
        n, has = len(which), self.has[which]
        any_of = lambda reach: rng.uniform(-reach, reach, n)[:, None, None]
        x, y = COLUMNS - 7.5 - any_of(shift), ROWS - 7.5 - any_of(shift)
        blue, tall, belt, strap, pocket, sticker = has.T[:, :, None, None].astype(np.float32)
        size = self.size[which][:, None, None]
        w, h = 5.7 - 1.7 * tall + size, 4 + 1.7 * tall + size
        body = soft_box(x, y, 0, 0, w, h)
        colour = np.where(blue[:, None] > 0, np.reshape([.2, .38, .68], (1, 3, 1, 1)), np.reshape([.68, .4, .2], (1, 3, 1, 1)))
        picture = .1 + (colour + self.shade[which][:, :, None, None] - .1) * body[:, None]
        for part, paint, cover in [
                (soft_box(x, y, 0, 0, 9, .7), [.85, .83, .78], belt), (soft_box(x, y, -1.8, 0, .7, 9), [.12, .1, .1], strap),
                (soft_box(x, y, 1.6, h / 2, 2.2, 1.3), [.5, .5, .5], .9 * pocket),
                (soft_box(x, y, 2, -h / 2, 1.3, 1.1), [1., .95, .6], sticker)]:
            k = (cover * part * body)[:, None]
            picture = picture * (1 - k) + np.reshape(paint, (1, 3, 1, 1)) * k
        k = (.8 * soft_box(x, y, 0, -h - .6, 1.6, .5))[:, None]                 # the handle
        picture = picture * (1 - k) + .5 * k
        picture = picture * (1 + rng.uniform(-cast, cast, (n, 3, 1, 1))) * (1 + rng.uniform(-light, light, (n, 1, 1, 1)))
        picture = picture + rng.normal(0, noise, picture.shape)
        return (picture * 3 - 1).astype(np.float32).reshape(n, -1)


@lru_cache(maxsize=1)
def office(number, shift=1.5, cases=2000, photographs=8, labelled=1500, asked=1500):
    """pool: photographs without labels, shape cases x photographs x 768.
    train and test: one photograph each of other cases, with their properties."""
    rng = np.random.default_rng([number, 1])
    pool = Cases(cases, [number, 2])
    out = {"shift": shift, "pool": np.stack([pool.photograph(np.arange(cases), rng, shift) for _ in range(photographs)], 1)}
    for name, n, k in (("train", labelled, 3), ("test", asked, 4)):
        some = Cases(n, [number, k])
        out[name] = {"x": some.photograph(np.arange(n), rng, shift), "has": some.has, "cases": some}
    return out


def as_pictures(x):
    """Back to height x width x colour, 0 to 1, for looking."""
    return np.clip((x.reshape(-1, 3, SIZE, SIZE).transpose(0, 2, 3, 1) + 1) / 3, 0, 1)
