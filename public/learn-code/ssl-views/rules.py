"""Hand-made rivals: what somebody who knows buttons would measure, with no training at all."""
import numpy as np
from buttons import SIZE

ANGLES = 24


def disc(x):
    """Which pixels belong to the button: those that differ from the cloth, which is seen along the border."""
    border = np.concatenate([x[:, :, 0], x[:, :, -1], x[:, :, :, 0], x[:, :, :, -1]], 2)
    cloth = np.median(border, 2)
    on = (np.abs(x - cloth[:, :, None, None]).sum(1) > .3).astype(float)
    yy, xx = np.mgrid[:SIZE, :SIZE]
    area = on.sum((1, 2)).clip(1)
    return on, area, (on * yy).sum((1, 2)) / area, (on * xx).sum((1, 2)) / area


def rings(x):
    """Brightness on eight circles round the button's middle, at 24 angles: photographs x circles x angles."""
    g = x.mean(1).astype(float)
    _, _, cy, cx = disc(x)
    r, a = (np.arange(8) + 1) * .75, np.arange(ANGLES) * 2 * np.pi / ANGLES
    py = (cy[:, None, None] + r[:, None] * np.sin(a)).clip(0, SIZE - 1.001)
    px = (cx[:, None, None] + r[:, None] * np.cos(a)).clip(0, SIZE - 1.001)
    i, j = py.astype(int), px.astype(int)
    fy, fx, n = py - i, px - j, np.arange(len(g))[:, None, None]
    return ((1 - fy) * (1 - fx) * g[n, i, j] + (1 - fy) * fx * g[n, i, j + 1]
            + fy * (1 - fx) * g[n, i + 1, j] + fy * fx * g[n, i + 1, j + 1])


def ring_means(x):
    """Does not change when the button is turned, and forgets the holes."""
    return rings(x).mean(2)


def ring_waves(x):
    """How strongly the brightness goes up and down 0 to 6 times on each circle. Does not change either."""
    return np.abs(np.fft.rfft(rings(x), axis=2))[:, :, :7].reshape(len(x), -1)


def mean_colour(x):
    return x.mean((2, 3))


def description(x):
    """Fixed before the final tins: hue (as an arrow), strength of colour, radius, hole distance, two or four."""
    on, area, cy, cx = disc(x)
    colour = (x * on[:, None]).sum((2, 3)) / area[:, None]
    grey = colour.mean(1).clip(1e-9)
    k = 3 ** -.5
    along, across = (colour @ [1, 0, -1]) / 2 ** .5, (colour @ [1, -2, 1]) / 6 ** .5
    size = np.hypot(along, across).clip(1e-9)
    yy, xx = np.mgrid[:SIZE, :SIZE]
    r = np.hypot(yy - cy[:, None, None], xx - cx[:, None, None])
    radius = np.sqrt(area / np.pi)
    inside = r < radius[:, None, None] * .75
    dark = inside * (grey[:, None, None] - x.mean(1)).clip(0)
    distance = (dark * r).sum((1, 2)) / dark.sum((1, 2)).clip(1e-9) / radius
    waves = np.abs(np.fft.rfft(rings(x), axis=2))[:, 1:5]
    holes = (waves[:, :, 2] - waves[:, :, 4]).sum(1) / waves[:, :, 0].sum(1).clip(1e-9)
    return np.stack([along / size, across / size, size / grey, radius, distance, holes], 1)
