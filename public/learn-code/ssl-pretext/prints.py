"""A box of old prints: small drawn pictures of eight things, all the right way up.

A print has three things with an up: the thing itself, light that falls from above, and an orange
date in the lower right corner. Each can be left out. The same seed always gives the same things.
Pictures are arrays n x 3 x 32 x 32 with values from 0 to 1.
"""
import numpy as np
from PIL import Image, ImageDraw

KINDS = ["house", "tree", "mug", "lamp", "boat", "umbrella", "chair", "bottle"]
SIZE = 32
LIGHT = 0.4                                     # from the top edge to the bottom edge
DIGITS = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001",
          "111100111001111", "111100111101111", "111001010010010", "111101111101111", "111101111001111"]
ORANGE = np.array([1.0, 0.55, 0.1], np.float32)

# Four paints. Each adds nothing to the mean of the three channels, so a grey copy cannot show it.
PAINTS = ["amber", "blue", "rose", "cyan"]
TINT = np.array([[.25, .03, -.28], [-.25, -.03, .28], [.24, -.26, .02], [-.28, .12, .16]], np.float32)
CUSTOM = np.array([0, 1, 2, 3, 3, 2, 1, 0])     # the usual paint of each kind: two kinds share a paint


def _shape(kind, pen, place):
    def poly(*points): pen.polygon([place(*p) for p in points], fill=255)
    def line(width, *points): pen.line([place(*p) for p in points], fill=255, width=width)
    def arc(x0, y0, x1, y1, n=24, a=0, b=2 * np.pi):
        return [((x0 + x1) / 2 + (x1 - x0) / 2 * np.cos(t), (y0 + y1) / 2 + (y1 - y0) / 2 * np.sin(t)) for t in np.linspace(a, b, n)]
    if kind == 0:
        poly((-1, 0), (0, -1), (1, 0)); poly((-.75, 0), (.75, 0), (.75, 1), (-.75, 1))
    if kind == 1:
        poly(*arc(-.8, -1, .8, .35)); poly((-.15, .2), (.15, .2), (.15, 1), (-.15, 1))
    if kind == 2:
        poly((-.8, -.6), (.45, -.6), (.35, .8), (-.7, .8)); line(5, *arc(.1, -.4, 1, .45, 20, -1.5, 1.5))
    if kind == 3:
        poly((-.4, -1), (.4, -1), (.85, -.1), (-.85, -.1)); poly((-.09, -.1), (.09, -.1), (.09, .85), (-.09, .85))
        poly((-.5, .8), (.5, .8), (.5, 1), (-.5, 1))
    if kind == 4:
        poly((-1, .4), (1, .4), (.6, .95), (-.6, .95)); poly((0, -1), (0, .25), (.8, .25)); line(4, (-.05, -1), (-.05, .4))
    if kind == 5:
        poly(*arc(-1, -.95, 1, .75, 20, np.pi, 2 * np.pi)); line(4, (0, -.1), (0, .8), (.2, .98), (.4, .8))
    if kind == 6:
        poly((-.7, -1), (-.45, -1), (-.45, 1), (-.7, 1)); poly((-.7, 0), (.65, 0), (.65, .25), (-.7, .25))
        poly((.45, .2), (.65, .2), (.65, 1), (.45, 1))
    if kind == 7:
        poly((-.2, -1), (.2, -1), (.2, -.45), (.5, -.1), (.5, 1), (-.5, 1), (-.5, -.1), (-.2, -.45))


def _mask(kind, rng):
    """Where the thing is: own size, width, place, a tilt of up to 12 degrees, mirrored or not."""
    n = SIZE * 3; picture = Image.new("L", (n, n)); pen = ImageDraw.Draw(picture)
    size, width = rng.uniform(.45, .75) * n / 2, rng.uniform(.8, 1.2)
    a, mirror = np.radians(rng.uniform(-12, 12)), rng.choice([-1, 1])
    ox, oy = n / 2 + rng.uniform(-.2, .2) * n / 2, n / 2 + rng.uniform(-.2, .2) * n / 2
    def place(x, y):
        x, y = mirror * x * size * width, y * size
        return ox + x * np.cos(a) - y * np.sin(a), oy + x * np.sin(a) + y * np.cos(a)
    _shape(kind, pen, place)
    return np.asarray(picture.resize((SIZE, SIZE), Image.BOX), np.float32) / 255


# Smooth patches: 5 x 5 random numbers enlarged to 32 x 32, down first and then across.
_GROW = np.asarray(Image.fromarray(np.eye(5, dtype=np.float32)).resize((5, SIZE), Image.BICUBIC))


def _patchy(rng, n):
    return _GROW @ rng.normal(size=(n, 3, 5, 5)).astype(np.float32) @ _GROW.T


def light_field(light=LIGHT):
    return np.broadcast_to(np.linspace(light / 2, -light / 2, SIZE, dtype=np.float32)[None, :, None], (3, SIZE, SIZE))


def paper(n, seed, thing=True, custom=None):
    """Things on patchy paper with noise, without light and date, before cutting to 0..1.
    custom: None for any colours; a share s gives every thing its kind's usual paint with chance s
    and otherwise one of the four paints at random. Returns pictures, kinds, paints (or None)."""
    rng = np.random.default_rng([seed, 0])
    kinds = rng.integers(0, 8, n)
    mask = np.stack([_mask(k, rng) for k in kinds])[:, None]
    if custom is None:
        paints, back, front = None, rng.uniform(.2, .8, (n, 3, 1, 1)), rng.uniform(0, 1, (n, 3, 1, 1))
        for i in range(n):                      # thing and paper differ by at least .25 in brightness
            while abs(back[i].mean() - front[i].mean()) < .25:
                back[i], front[i] = rng.uniform(.2, .8, (3, 1, 1)), rng.uniform(0, 1, (3, 1, 1))
    else:
        usual, any_paint = rng.random(n) < custom, rng.integers(0, 4, n)
        paints = np.where(usual, CUSTOM[kinds], any_paint)
        grey = rng.uniform(.3, .7, (n, 2))
        while (close := abs(grey[:, 0] - grey[:, 1]) < .2).any():
            grey[close] = rng.uniform(.3, .7, (close.sum(), 2))
        back = np.repeat(grey[:, :1, None, None], 3, 1)
        front = grey[:, 1, None, None, None] + TINT[paints][:, :, None, None]
    x = back * (1 - mask) + front * mask if thing else np.repeat(back, SIZE, 2).repeat(SIZE, 3)
    x = x + .096 * _patchy(rng, n)
    return (x + .06 * rng.normal(size=x.shape)).astype(np.float32), kinds, paints


def date_layer(n, seed):
    """The date alone: -1 where nothing is printed. Returns pictures and the last digit."""
    digits = np.random.default_rng([seed, 1]).integers(0, 10, (n, 3))
    layer = np.full((n, 3, SIZE, SIZE), -1, np.float32)
    for i in range(n):
        for j, d in enumerate(digits[i]):
            on = np.array(list(DIGITS[d])).reshape(5, 3) == "1"
            layer[i, :, SIZE - 7:SIZE - 2, SIZE - 13 + 4 * j:SIZE - 10 + 4 * j][:, on] = ORANGE[:, None]
    return layer, digits[:, 2]


def turn(x, k):
    """k quarter turns against the clock. Pixels only change places: no new values, nothing blurred."""
    return np.rot90(x, k, axes=(-2, -1)).copy()


def put_together(things, light, dates):
    x = np.clip(things + light, 0, 1)
    return np.where(dates >= 0, dates, x) if dates is not None else x


def make(n, seed, light=LIGHT, date=True, thing=True):
    """Finished prints, all upright, and the kind of each."""
    things, kinds, _ = paper(n, seed, thing)
    return put_together(things, light_field(light), date_layer(n, seed)[0] if date else None).astype(np.float32), kinds


# ---------------------------------------------------------------- repairs
_u = np.linspace(-1, 1, SIZE, dtype=np.float32)
OPEN = np.ones((SIZE, SIZE), np.float32)        # 0 in all four corners, both ways round
for _r in (slice(0, 14), slice(SIZE - 14, SIZE)):
    for _c in (slice(0, 8), slice(SIZE - 8, SIZE)):
        OPEN[_r, _c] = OPEN[_c, _r] = 0


def cover(x):
    """Grey over all four corners: the cover looks the same after every quarter turn."""
    return x * OPEN + .5 * (1 - OPEN)


def cover_one(x):
    """Grey over the date only. Must be done before turning."""
    x = x.copy(); x[..., SIZE - 8:, SIZE - 14:] = .5
    return x


def level(x):
    """Take away the best-fitting slope of brightness, down and across, for each colour.
    The slope is fitted outside the corners, so that the date cannot tilt it."""
    norm, mean = (OPEN * _u**2).sum(), (x * OPEN).sum((-2, -1), keepdims=True) / OPEN.sum()
    rest = (x - mean) * OPEN
    down = (rest * _u[:, None]).sum((-2, -1), keepdims=True) / norm
    across = (rest * _u).sum((-2, -1), keepdims=True) / norm
    return x - down * _u[:, None] - across * _u


REPAIRS = {"none": lambda x: x, "cover": cover, "level": level, "both": lambda x: cover(level(x)),
           "one box": lambda x: cover_one(level(x))}


# ---------------------------------------------------------------- features written by hand
def edges(x, cell=8, bins=8):
    """Edge directions: how much edge of each of 8 directions lies in each of 7 x 7 overlapping cells.
    A light-dark edge and a dark-light edge count the same. 392 numbers for each picture."""
    k = np.array([1, 4, 6, 4, 1]) / 16
    def blur(z, axis):
        width = [(0, 0)] * z.ndim; width[axis] = (2, 2)
        z = np.pad(z, width, "edge"); size = z.shape[axis] - 4
        return sum(w * np.take(z, np.arange(i, i + size), axis) for i, w in enumerate(k))
    x = blur(blur(x.astype(float), 2), 3)
    gy, gx = np.gradient(x, axis=(2, 3))
    xx, yy, xy = (gx * gx).sum(1), (gy * gy).sum(1), (gx * gy).sum(1)
    angle = .5 * np.arctan2(2 * xy, xx - yy) % np.pi
    strength, which = np.sqrt(xx + yy), (angle / np.pi * bins).astype(int) % bins
    out = []
    for r in range(0, SIZE - cell + 1, cell // 2):
        for c in range(0, SIZE - cell + 1, cell // 2):
            here = (slice(None), slice(r, r + cell), slice(c, c + cell))
            out.append(np.stack([(strength[here] * (which[here] == b)).sum((1, 2)) for b in range(bins)], 1))
    F = np.concatenate(out, 1)
    return np.sqrt(F / F.sum(1, keepdims=True))
