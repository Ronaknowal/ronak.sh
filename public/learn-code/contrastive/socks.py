"""The sock drawer: drawn photographs, 16 x 16 pixels, three colour channels.

A pair of socks has a design (6 colours x 4 patterns = 24) and its own wear: shade, fading,
length and perhaps a light toe. A view is one photograph of the pair: it is shifted, the pattern
starts elsewhere, the lamp and the colour of the light change, and there is noise.
Two pairs can have the same design, as in a real drawer.
"""
import numpy as np

SIZE = 16
COLOURS = ["red", "orange", "yellow", "blue", "violet", "pink"]
HUES = np.array([0.0, 0.075, 0.15, 0.55, 0.66, 0.83])        # where on the colour circle, 0 to 1
PATTERNS = ["plain", "narrow stripes", "wide stripes", "dots"]
row, col = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)


def rgb(hue, saturation, value):
    k = np.stack([(n + hue % 1 * 6) % 6 for n in (5, 3, 1)], -1)
    return value[..., None] * (1 - saturation[..., None] * np.clip(np.minimum(k, 4 - k), 0, 1))


def soft(t):
    return 1 / (1 + np.exp(-3 * np.clip(t, -8, 8)))          # an edge about one pixel wide


class Drawer:
    def __init__(self, pairs, seed):
        r = np.random.default_rng(seed)
        self.pairs = pairs
        self.colour, self.pattern = r.integers(0, 6, pairs), r.integers(0, 4, pairs)
        self.shade, self.fade = r.uniform(-.02, .02, pairs), r.uniform(.5, .95, pairs)
        self.length, self.toe = r.uniform(8, 13, pairs), r.integers(0, 2, pairs)
        self.design = self.colour * 4 + self.pattern

    def view(self, which, r, shift=1.5, light=.35, cast=.25, noise=.06):
        """One new photograph of each pair in `which`, and how strong its lamp was."""
        m = len(which)
        tall = lambda a: np.asarray(a)[:, None, None].astype(np.float32)
        x, y = col - tall(r.uniform(-shift, shift, m)), row - tall(r.uniform(-shift, shift, m))
        end = tall(self.length[which])
        leg = soft(x - 3.5) * soft(8.5 - x) * soft(y - .5) * soft(end - y)
        foot = soft(x - 3.5) * soft(13.5 - x) * soft(y - end + 4) * soft(end - y)
        sock = np.maximum(leg, foot)

        start, start2 = tall(r.uniform(0, 1, m)), tall(r.uniform(0, 1, m))
        wave = lambda t, period, s: np.cos(2 * np.pi * (t / period + s))
        p = self.pattern[which][:, None, None]
        light_part = np.select([p == 1, p == 2, p == 3],
                               [soft(2 * wave(y, 2.6, start)), soft(2 * wave(y, 5.2, start)),
                                soft(3 * wave(y, 3.6, start) * wave(x, 3.6, start2) - 1)], 0.)
        flat = np.ones((1, SIZE, SIZE))
        wool = rgb(tall(HUES[self.colour[which]] + self.shade[which]) * flat,
                   tall(self.fade[which]) * (1 - .8 * light_part), .55 + .35 * light_part)
        toe = (tall(self.toe[which]) * soft(x - 11) * sock)[..., None]
        picture = (wool * (1 - toe) + .9 * toe) * sock[..., None] + .12 * (1 - sock[..., None])

        tint = 1 + r.uniform(-cast, cast, (m, 1, 1, 3))
        lamp = 1 + r.uniform(-light, light, (m, 1, 1, 1))
        picture = picture * tint * lamp + r.normal(0, noise, (m, SIZE, SIZE, 3))
        return picture.astype(np.float32), lamp.ravel()
