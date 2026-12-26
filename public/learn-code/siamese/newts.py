"""An invented world: newts with dark spots on their bellies, and photos of them.

A newt is a list of spots. It keeps them for life. A photo turns, shifts, bends and zooms the newt,
and changes the light. `wriggle` adds an S-shaped bend, which is used only in the last experiment.
"""
import numpy as np

H, W = 24, 40                                       # a photo is 24 x 40 grey numbers
YY, XX = np.meshgrid(np.arange(H) - (H - 1) / 2, np.arange(W) - (W - 1) / 2, indexing="ij")


def make_newts(n, rng):
    """n x 15 x 6 numbers: is there a spot, x, y, two radii, tilt. Fifteen places, each used with chance 0.6."""
    gx, gy = np.meshgrid((np.arange(5) - 2) * 6.4, (np.arange(3) - 1) * 4.2)
    gx, gy, shape = gx.ravel(), gy.ravel(), (n, 15)
    there = rng.random(shape) < 0.6
    x, y = gx + rng.uniform(-2.0, 2.0, shape), gy + rng.uniform(-1.3, 1.3, shape)
    long, short = rng.uniform(1.2, 2.6, shape), rng.uniform(1.0, 1.9, shape)
    return np.stack([there, x, y, long, short, rng.uniform(-0.8, 0.8, shape)], 2)


def s_bend(x):
    """Sideways shift in pixels at place x along the body, for a wriggle of 1."""
    return x * (x ** 2 - 205) / 1000


def photos(newts, who, rng, sway=None):
    """One photo for each entry of `who`. `sway` is the size of the S-bend in each photo (None: no S-bend)."""
    n = len(who)
    spots = newts[who]
    draw = lambda low, high: rng.uniform(low, high, (n, 1, 1))
    turn, dx, dy = draw(-0.22, 0.22), draw(-2.5, 2.5), draw(-1.8, 1.8)
    zoom, bend = np.exp(draw(-0.12, 0.12)), draw(-0.014, 0.014)
    # where on the newt does each pixel look?
    px, py = XX[None] - dx, YY[None] - dy
    x = (np.cos(turn) * px + np.sin(turn) * py) / zoom
    y = (-np.sin(turn) * px + np.cos(turn) * py) / zoom - bend * (x ** 2 - 80)
    if sway is not None:
        y = y - np.reshape(sway, (n, 1, 1)) * s_bend(x)
    half = 7.6 * np.sqrt(np.clip(1 - (x / 18.5) ** 2, 0, 1)) + 1e-3
    body = (np.abs(x) < 18.5) / (1 + np.exp(-(half - np.abs(y)) * 2))
    grow, dark = np.exp(draw(-0.18, 0.18)), np.zeros((n, H, W))
    for j in range(spots.shape[1]):
        there, sx, sy, long, short, tilt = spots[:, j, :, None, None].transpose(1, 0, 2, 3)
        ex, ey = x - sx, y - sy
        a = (np.cos(tilt) * ex + np.sin(tilt) * ey) / (long * grow)
        b = (-np.sin(tilt) * ex + np.cos(tilt) * ey) / (short * grow)
        dark = np.maximum(dark, there / (1 + np.exp((np.sqrt(a ** 2 + b ** 2 + 1e-9) - 1) * 5)))
    skin, spot, hand = draw(0.62, 0.90), draw(0.08, 0.30), draw(0.30, 0.75)
    image = body * (skin + (spot - skin) * dark) + (1 - body) * hand
    light = draw(0, 2 * np.pi)                       # light from one side
    image = image * (1 + draw(0, 0.35) * (np.cos(light) * XX / 20 + np.sin(light) * YY / 12))
    for smallest, grey in ((1.5, 1.0), (1.5, 0.4)):  # a patch of glare and a patch of mud
        cx, cy, radius = draw(-15, 15), draw(-7, 7), draw(smallest, 3.6)
        patch = 1 / (1 + np.exp((np.sqrt((XX - cx) ** 2 + (YY - cy) ** 2) - radius) * 2.5))
        image = image * (1 - patch) + grey * patch
    return np.clip(image + rng.normal(0, 0.05, image.shape), 0, 1.2).astype(np.float32)


def album(n, per_newt, seed, wriggle=0.0):
    """Photos of n fresh newts, in order: photos[i, r] is photo r of newt i. The same seed gives the same
    newts and, apart from the S-bend, the same photos for every value of `wriggle`."""
    rng = np.random.default_rng(seed)
    newts, who = make_newts(n, rng), np.repeat(np.arange(n), per_newt)
    sway = np.random.default_rng([seed, 1]).uniform(-1, 1, len(who)) * wriggle
    parts = [photos(newts, who[i:i + 1000], rng, sway[i:i + 1000] if wriggle else None) for i in range(0, len(who), 1000)]
    return np.concatenate(parts).reshape(n, per_newt, H, W), newts


if __name__ == "__main__":
    pictures, newts = album(200, 6, seed=2)
    print("photos", pictures.shape, "| spots on a newt: mean %.1f, from %d to %d" % (
        newts[:, :, 0].sum(1).mean(), newts[:, :, 0].sum(1).min(), newts[:, :, 0].sum(1).max()))
    # Can something other than the spots give a newt away?
    flat = pictures.reshape(1200, -1)
    who = np.repeat(np.arange(200), 6)
    i, j = np.triu_indices(1200, 1)
    for name, v in (("mean brightness", flat.mean(1)), ("share of dark pixels", (flat < 0.35).mean(1))):
        gap = np.abs(v[i] - v[j])
        same, other = gap[who[i] == who[j]], np.sort(gap[who[i] != who[j]])
        wins = (np.searchsorted(other, same, "left") + np.searchsorted(other, same, "right")) / 2 / len(other)
        print("%s: a same pair is nearer than a different pair in %.1f%% of comparisons" % (name, 100 * (1 - wins.mean())))
