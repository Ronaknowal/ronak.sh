"""Draw handwritten-looking digits from strokes, and measure them the way the UCI digits were measured.

python draw.py            one digit step by step, then the average ink of both programs"""
import numpy as np


def arc(cx, cy, rx, ry, start, stop, n=24):
    t = np.radians(np.linspace(start, stop, n))
    return np.c_[cx + rx * np.cos(t), cy + ry * np.sin(t)]


def curve(a, b, c, d, n=20):
    """A smooth line from a to d, pulled towards b and c."""
    t = np.linspace(0, 1, n)[:, None]
    a, b, c, d = map(np.array, (a, b, c, d))
    return (1 - t)**3 * a + 3 * t * (1 - t)**2 * b + 3 * t * t * (1 - t) * c + t**3 * d


def line(*points):
    return np.array(points, float)


# x to the right, y down, in a box from 0 to 1. Every digit has one or more ways of writing it; a way is a list of strokes.
WAYS = {
    0: [[arc(.5, .5, .32, .5, -90, 270, 40)]],
    1: [[line((.5, 0), (.5, 1))], [line((.25, .25), (.52, 0), (.52, 1))],
        [line((.25, .22), (.5, 0), (.5, 1)), line((.2, 1), (.8, 1))]],
    2: [[np.r_[arc(.5, .28, .33, .28, -170, 20), line((.12, 1)), line((.88, 1))]],
        [np.r_[arc(.5, .27, .33, .27, -170, 25), curve((.8, .4), (.6, .75), (.3, .95), (.15, .92)),
               curve((.15, .92), (.1, .75), (.4, .8), (.9, 1))]]],
    3: [[np.r_[arc(.45, .25, .33, .25, -150, 80), arc(.45, .74, .38, .26, -80, 150)]],
        [np.r_[line((.15, 0), (.8, 0), (.42, .4)), arc(.45, .7, .36, .3, -90, 150)]]],
    4: [[line((.62, 1), (.62, 0), (.08, .68), (.95, .68))],
        [line((.15, 0), (.12, .52), (.85, .52)), line((.8, .05), (.72, 1))]],
    5: [[np.r_[line((.85, 0), (.25, 0), (.2, .42)), arc(.45, .68, .37, .32, -120, 150)]]],
    6: [[np.r_[curve((.75, 0), (.3, .15), (.12, .5), (.14, .72)), arc(.48, .72, .34, .28, 180, -180, 36)]]],
    7: [[line((.1, 0), (.88, 0), (.35, 1))], [line((.1, 0), (.88, 0), (.35, 1)), line((.3, .5), (.8, .5))]],
    8: [[arc(.5, .24, .27, .24, 90, 450, 32), arc(.5, .74, .34, .26, -90, 270, 32)]],
    9: [[arc(.48, .28, .32, .28, 0, 360, 34), line((.8, .28), (.75, 1))],
        [arc(.48, .28, .32, .28, 0, 360, 34), curve((.8, .28), (.8, .8), (.6, 1), (.2, .95))]]}

# Two ways of writing a 4 that the first program did not have: a closed loop, and an open 4 with a short right arm.
LOOPED = [np.r_[curve((.55, 0), (.1, .3), (-.05, .62), (.45, .6)), curve((.45, .6), (.95, .58), (.95, .2), (.62, .28))],
          line((.6, .3), (.52, 1))]
SHORT_ARM = [np.r_[curve((.5, 0), (.2, .25), (.05, .5), (.15, .58)), line((.92, .58))], line((.72, .3), (.55, 1))]
WAYS_2 = WAYS | {4: WAYS[4] + [LOOPED, SHORT_ARM]}

FIRST = dict(ways=WAYS, bend=.05, lean=.15, pen=(3, 5), width=(18, 24), wide_one=(1, 1))
SECOND = dict(ways=WAYS_2, bend=.05, lean=.15, pen=(4, 6.5), width=(18, 24), wide_one=(1, 2.2))


def dense(stroke):
    """Fill every straight piece with close points."""
    pieces = [np.linspace(a, b, 2 + int(28 * np.hypot(*(b - a))), endpoint=False) for a, b in zip(stroke[:-1], stroke[1:])]
    return np.concatenate(pieces + [stroke[-1:]])


def ink(strokes, pen, width, pen_stretch=1):
    """Fit the strokes into a box 32 high and at most `width` wide; a pixel is ink if the pen passes over its centre."""
    points = np.concatenate(strokes)
    low, high = points.min(0), points.max(0)
    size = np.maximum(high - low, 1e-6)
    tall = (32 - pen) / size[1]
    wide = min(tall, (width - pen) / size[0])
    centres, nearest = np.arange(32) + .5, np.full((32, 32), np.inf)
    for stroke in strokes:
        at = (stroke - (low + high) / 2) * [wide, tall] + 16
        across, down = ((centres[:, None] - at[:, 0]) / pen_stretch)**2, (centres[:, None] - at[:, 1])**2
        nearest = np.minimum(nearest, (down[:, None, :] + across[None, :, :]).min(-1))
    return nearest <= (pen / 2)**2


def counts(picture):
    """32 x 32 yes/no pixels to 8 x 8 numbers: how many of the 16 pixels in each 4 x 4 block are ink."""
    return picture.reshape(8, 4, 8, 4).sum((1, 3))


def draw(rng, digit, ways, bend, lean, pen, width, wide_one):
    """Draw every setting at random inside its range. The label is the digit we asked for."""
    strokes = ways[digit][rng.integers(len(ways[digit]))]
    shape = np.eye(2) + rng.uniform(-bend, bend, (2, 2)) * 1.5
    shape[0, 1] += rng.uniform(-lean, lean)
    phase, size = rng.uniform(0, 6.3, (2, 2)), rng.uniform(0, bend, (2, 2))

    def move(p):
        wave_x = (size[0] * np.sin(3 * p[:, [1]] * [1, 2] + phase[0])).sum(1)
        wave_y = (size[1] * np.sin(3 * p[:, [0]] * [1, 2] + phase[1])).sum(1)
        return (p - .5) @ shape.T + np.c_[wave_x, wave_y]

    stretch = rng.uniform(*wide_one) if digit == 1 else 1
    return counts(ink([move(dense(s)) for s in strokes], rng.uniform(*pen), rng.uniform(*width), stretch))


def many(n, seed, settings):
    """n drawn digits, the same number of each: 64 counts and the label."""
    rng = np.random.default_rng(seed)
    labels = np.arange(n) % 10
    return np.array([draw(rng, d, **settings).ravel() for d in labels]), labels


if __name__ == "__main__":
    seven = ink([dense(s) for s in WAYS[7][1]], pen=5, width=22)
    print("a barred 7: ink on 32 x 32 pixels, then counts per 4 x 4 block")
    for row in seven:
        print("".join("#" if p else "." for p in row))
    print(counts(seven), "\n")
    for name, settings in (("first program", FIRST), ("second program", SECOND)):
        x, y = many(1000, 0, settings)
        print(f"{name}: {len(y)} digits, {x.sum(1).mean():.0f} ink pixels each on average")
