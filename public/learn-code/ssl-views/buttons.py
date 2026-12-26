"""A tin of drawn buttons, several photographs of each. NumPy only.

Colour is a turn round the grey axis: amber sits at 0 degrees and blue at 180, each with a spread
of 25 degrees either way, so a turn of the colours by half a circle exchanges the two families.
Two and four holes have the same total dark area, so the amount of dark gives nothing away.
"""
import numpy as np

SIZE = 16
AMBER = np.array([.17, 0, -.17])               # added to grey; the three parts sum to 0


def hue_matrix(degrees):
    """Turns a colour (red, green, blue) round the grey axis."""
    a = np.deg2rad(np.asarray(degrees, float))[..., None, None]
    k = 3 ** -.5
    cross = np.array([[0, -k, k], [k, 0, -k], [-k, k, 0]])
    return np.cos(a) * np.eye(3) + np.sin(a) * cross + (1 - np.cos(a)) * np.ones((3, 3)) / 3


def designs(n, rng):
    """n buttons. The first three entries are the properties people ask for."""
    return dict(four=rng.integers(0, 2, n), blue=rng.integers(0, 2, n), large=rng.integers(0, 2, n),
                hue=rng.uniform(-25, 25, n), grey=rng.uniform(.40, .60, n), radius=rng.uniform(-.35, .35, n),
                spacing=rng.uniform(.30, .40, n), rim=rng.uniform(0, .12, n))


def photographs(d, per_button, rng, sup=3):
    """Every photograph has its own turn, place, light, cloth and noise. Returns pictures and button numbers."""
    button = np.repeat(np.arange(len(d["four"])), per_button)
    m = len(button)
    of = lambda name: d[name][button][:, None, None]
    own = lambda low, high: rng.uniform(low, high, m)[:, None, None]
    c = (np.arange(SIZE * sup) + .5) / sup - SIZE / 2
    y, x = np.meshgrid(c, c, indexing="ij")
    x, y, turn = x - own(-.7, .7), y - own(-.7, .7), own(0, 2 * np.pi)
    R = np.where(of("large"), 6.6, 5.0) + of("radius")
    r = np.hypot(x, y)
    u, v = (x * np.cos(turn) + y * np.sin(turn)) / R, (-x * np.sin(turn) + y * np.cos(turn)) / R
    s, q = of("spacing"), of("spacing") / 2 ** .5
    two = np.minimum((u - s) ** 2, (u + s) ** 2) + v ** 2 < .17 ** 2
    four = (np.abs(u) - q) ** 2 + (np.abs(v) - q) ** 2 < .17 ** 2 / 2
    hole = np.where(of("four"), four, two)
    disc = r < R
    body = of("grey") - of("rim") * (r > R - 1.1)
    grey = np.where(hole, .12, np.where(disc, body, own(.70, .85)))
    colour = hue_matrix(180. * d["blue"][button] + d["hue"][button]) @ AMBER
    fine = grey[:, None] + (disc & ~hole)[:, None] * colour[:, :, None, None]
    x = fine.reshape(m, 3, SIZE, sup, SIZE, sup).mean((3, 5))
    x = x * rng.uniform(.85, 1.12, m)[:, None, None, None] + rng.normal(0, .03, x.shape)
    return x.astype(np.float32), button


PARTS = dict(pool=(1000, 2), train=(500, 4), val=(300, 2), test=(500, 4))      # buttons, photographs of each


def tin(number, parts=PARTS):
    """Four separate sets of buttons. pool has no labels as far as any training here is concerned."""
    out, first = {}, 0
    for i, (name, (n, per)) in enumerate(parts.items()):
        rng = np.random.default_rng([number, i])
        d = designs(n, rng)
        x, button = photographs(d, per, rng)
        out[name] = dict(x=x, button=button + first, four=d["four"][button], blue=d["blue"][button])
        first += n
    return out
