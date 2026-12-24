"""Draw small colour pictures of tableware standing on real photographed surfaces.

An object has an outline, a glaze and a gloss. A session is one place and light, shared by all
pictures of one object. A mug and a tumbler get their bodies from the same ranges, so the handle is
the only thing that tells them apart, and it can turn out of sight behind the body.

Run this file to write the training and validation pictures to the folder work/.
"""
from pathlib import Path

import numpy as np
import skimage
from PIL import Image

KINDS = ["mug", "tumbler", "bowl", "jug", "bottle"]
SURFACES = ["brick", "grass", "gravel"]
REGIONS = {"train": 0, "validation": 1, "test": 2}   # each set sees its own third of every surface photo
SIZE = 64                                            # pictures are 64 x 64 x 3
WORK = Path(__file__).parent / "work"

_folder = Path(skimage.__file__).parent / "data"
_photos = {name: np.asarray(Image.open(_folder / f"{name}.png").convert("L")) for name in SURFACES}


def rgb(hue, saturation, value):
    k = (np.array([5, 3, 1]) + hue * 6) % 6
    return value - value * saturation * np.clip(np.minimum(k, 4 - k), 0, 1)


def new_object(kind, g):
    """One physical thing. Lengths are shares of the picture's side."""
    u = g.uniform
    cup = (u(.42, .64), u(.16, .25), u(-.05, .03), u(0, .03))
    height, radius, taper, curve = {
        "mug": cup, "tumbler": cup,
        "bowl": (u(.20, .30), u(.30, .40), 0, 0),
        "jug": (u(.60, .78), u(.18, .25), 0, u(.03, .07)),
        "bottle": (u(.74, .90), u(.12, .18), 0, 0)}[kind]
    return dict(kind=kind, height=height, radius=radius, taper=taper, curve=curve,
                glaze=rgb(u(), u(.15, .85), u(.35, .95)), gloss=u(.1, .5), neck=u(.38, .5),
                handle=(u(.09, .14), u(.55, .8), u(.030, .045)),
                band=(u(.25, .7), u(.05, .15), rgb(u(), u(.2, .9), u(.3, 1))) if g.random() < .4 else None)


def new_session(g, region, surface=None):
    """One place and light. The random draws are the same whatever surface is asked for."""
    u, own = g.uniform, SURFACES[g.integers(3)]
    return dict(surface=surface or own, region=REGIONS[region], tint=rgb(u(), u(0, .5), u(.55, 1)),
                zoom=u(.8, 1.28), spot=(u(), u()), light=g.choice([-1, 1]) * u(.3, .9), level=u(.7, 1.1))


def outline(o, t):
    """Half the width at height t, from 0 at the bottom to 1 at the rim."""
    r = o["radius"]
    if o["kind"] == "bowl":
        return r * (.45 + .55 * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)))
    if o["kind"] == "bottle":
        return r * (o["neck"] + (1 - o["neck"]) / (1 + np.exp((t - .62) / .035)))
    if o["kind"] == "jug":
        return r * (1 - .28 * np.exp(-((t - .80) / .13) ** 2)) + o["curve"] * np.sin(np.pi * np.clip(t / .7, 0, 1))
    return r + o["taper"] * (1 - t) + o["curve"] * np.sin(np.pi * t)


def draw(o, s, g, turn=None, place=None, show_object=True):
    """One picture, and how many pixels the handle sticks out of the body (0 if there is none)."""
    u, n = g.uniform, 2 * SIZE                       # draw at twice the size, then average
    Y, X = (np.mgrid[0:n, 0:n] + .5) / n
    width = int(s["zoom"] * 128)
    left = 173 * s["region"] + int((.8 * s["spot"][0] + u(0, .2)) * (166 - width))
    top = int((.8 * s["spot"][1] + u(0, .2)) * (510 - width))
    patch = Image.fromarray(_photos[s["surface"]][top:top + width, left:left + width])
    img = (.25 + .95 * np.asarray(patch.resize((n, n), Image.BILINEAR)) / 255)[..., None] * s["tint"] * .85

    size, L = u(.85, 1.05), s["light"]
    drawn_place, drawn_turn = (u(.40, .60), u(.86, .95)), u(-1.1, 1.1) + (np.pi if g.random() < .5 else 0)
    cx, base = place or drawn_place
    turn = drawn_turn if turn is None else turn
    tilt, H = u(.16, .26), o["height"] * size
    half = lambda t: outline(o, np.asarray(t, float)) * size
    has_handle, showing = o["kind"] in ("mug", "jug"), 0.0

    def draw_handle():
        reach, tall, thick = o["handle"]
        reach, tall, c = reach * size, tall * H / 2, np.cos(turn)
        hx, hy, a = cx + c * half(.5) * .92, base - H * (.52 if o["kind"] == "mug" else .60), max(abs(c) * reach, 1e-3)
        outer = ((X - hx) / (a + thick / 2)) ** 2 + ((Y - hy) / (tall + thick / 2)) ** 2
        inner = ((X - hx) / max(a - thick / 2, 1e-3)) ** 2 + ((Y - hy) / (tall - thick / 2)) ** 2
        m = (outer <= 1) & ((inner >= 1) | (a < thick / 2)) & ((X - hx) * np.sign(c) > -.02)
        shade = np.clip(.62 + .30 * np.clip((X - hx) / (a + thick) * L + .2, -1, 1), .2, 1.2)
        img[m] = (o["glaze"] * shade[..., None])[m]
        return max(0.0, SIZE * (abs(hx - cx) + a + thick / 2 - half(.5)))

    if show_object:
        shadow = np.exp(-(((X - cx + .05 * L) / (half(0) * 1.5)) ** 2 + ((Y - base) / (half(0) * .45)) ** 2) ** 2)
        img *= (1 - .5 * shadow)[..., None]
        if has_handle and np.sin(turn) < 0:          # behind the body
            showing = draw_handle()
        t = (base - Y) / H
        nx = (X - cx) / half(np.clip(t, 0, 1))
        lift = .5 * tilt * half(np.clip(t, 0, 1)) * np.sqrt(np.clip(1 - nx ** 2, 0, 1))
        t = (base - Y + lift) / H                    # seen slightly from above, so edges curve
        nx = (X - cx) / half(np.clip(t, 0, 1))
        body = (np.abs(nx) <= 1) & (t >= 0) & (t <= 1)
        nz = np.sqrt(np.clip(1 - nx ** 2, 0, 1))
        colour = np.broadcast_to(o["glaze"], img.shape).copy()
        if o["band"]:
            colour[np.abs(t - o["band"][0]) < o["band"][1] / 2] = o["band"][2]
        lit = .35 + .65 * np.clip(nx * L + nz * np.sqrt(1 - L * L), 0, 1)
        img[body] = (colour * lit[..., None] + o["gloss"] * np.exp(-((nx - .55 * L) / .12) ** 2)[..., None])[body]
        rim, ry = half(1), base - H
        img[((X - cx) / rim) ** 2 + ((Y - ry) / (rim * tilt * .5)) ** 2 <= 1] = np.clip(o["glaze"] * 1.08 + .06, 0, 1)
        m = ((X - cx) / (rim * .88)) ** 2 + ((Y - ry) / (rim * tilt * .4)) ** 2 <= 1
        img[m] = (o["glaze"] * (.35 + .25 * np.clip(-(X - cx) / rim * L, -1, 1))[..., None])[m]
        if o["kind"] == "jug":                       # the spout points away from the handle
            c = -np.cos(turn)
            sx = cx + c * rim * .95
            img[(np.abs(Y - ry - .012) < .028 * size) & ((X - sx) * np.sign(c) >= -.02)
                & (np.abs(X - sx) < abs(c) * .07 * size * (1 - (Y - ry) / .06))] = o["glaze"] * .95
        if has_handle and np.sin(turn) >= 0:         # in front of the body
            showing = draw_handle()
    img = np.clip(img * s["level"] * u(.93, 1.07), 0, 1).reshape(SIZE, 2, SIZE, 2, 3).mean((1, 3))
    img = img + g.normal(0, .015, img.shape)
    return (np.clip(img, 0, 1) * 255).round().astype("uint8"), showing


def make_set(region, objects, photos, seed, kinds=KINDS, surface=None, show_object=True):
    """`objects` things of each kind, `photos` pictures of each.

    Every object has its own random stream, so two calls that differ only in `surface`
    (a rule: kind, number -> surface name) draw the same objects, poses and noise."""
    rows = []
    for kind in kinds:
        k = KINDS.index(kind)
        for j in range(objects):
            g = np.random.default_rng([seed, k, j])
            o, s = new_object(kind, g), new_session(g, region, surface and surface(kind, j))
            for _ in range(photos):
                picture, showing = draw(o, s, g, show_object=show_object)
                rows.append((picture, k, 1000 * k + j, SURFACES.index(s["surface"]), showing))
    return dict(zip(["x", "y", "object", "surface", "handle"], map(np.array, zip(*rows))))


SETS = {"train-A": ("train", 40, 8, 101), "train-B": ("train", 40, 8, 102), "validation": ("validation", 40, 4, 201)}


def load(name):
    """A set from work/, drawn first if it is not there yet."""
    file = WORK / f"{name}.npz"
    if not file.exists():
        WORK.mkdir(exist_ok=True)
        np.savez(file, **make_set(*SETS[name]))
    return dict(np.load(file))


if __name__ == "__main__":
    for name, (region, objects, photos, seed) in SETS.items():
        d = load(name)
        print(f"{name:10}  {len(d['y'])} pictures of {len(np.unique(d['object']))} objects,"
              f" {objects} of each kind, {photos} pictures of each;  shape {d['x'].shape[1:]}")
