"""One described table scene, turned into a picture and four kinds of label. Needs numpy and Pillow.

python scene.py            writes scene-*.png and prints the boxes"""
import numpy as np
from PIL import Image

W, H, F = 320, 220, 470                                   # picture size in pixels, focal length in pixels
SCENE = [                                                 # the scene record: lengths in centimetres, x right, y up, z away
    dict(name="tin", shape="cylinder", at=(-5.5, 0, 62), radius=4.5, height=11, colour=(.86, .80, .72)),
    dict(name="ball", shape="sphere", at=(12, 4.5, 58), radius=4.5, colour=(.83, .47, .24)),
    dict(name="box", shape="block", at=(-.5, 0, 50), size=(9, 15, 5), colour=(.42, .57, .78))]
EYE, DOWN = np.array([2., 22., 0.]), np.radians(19)       # the camera, 22 cm above the table, looking a little down
LAMP = np.array([-.5, .8, -.45]) / np.linalg.norm([-.5, .8, -.45])


def rays():
    x, y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5)
    a, b = (x - W / 2) / F, -(y - H / 2) / F
    c, s = np.cos(DOWN), np.sin(DOWN)
    return np.stack([a, b * c - s, b * s + c], -1)        # one direction per pixel, depth 1 along the camera's axis


def hit(thing, eye, d):
    """Distance along every ray to the thing (infinite where it misses) and the direction its surface faces there."""
    far, n = np.full(d.shape[:-1], np.inf), np.zeros(d.shape)

    def keep(t, normal, ok):
        better = ok & (t > 1e-6) & (t < far)
        far[better], n[better] = t[better], np.broadcast_to(normal, d.shape)[better]

    o = eye - np.array(thing["at"], float)
    with np.errstate(divide="ignore", invalid="ignore"):
        if thing["shape"] == "table":
            keep(-eye[..., 1] / d[..., 1], (0, 1, 0), d[..., 1] < 0)
        elif thing["shape"] == "block":
            half = np.array(thing["size"]) / 2
            o = o - [0, half[1], 0]
            for axis in range(3):
                for side in (-1, 1):
                    t = (side * half[axis] - o[..., axis]) / d[..., axis]
                    at = o + t[..., None] * d
                    keep(t, side * np.eye(3)[axis], np.all(np.abs(np.delete(at, axis, -1)) <= np.delete(half, axis), -1))
        else:
            use = [0, 2] if thing["shape"] == "cylinder" else [0, 1, 2]
            a, b = (d[..., use]**2).sum(-1), (d[..., use] * o[..., use]).sum(-1)
            t = (-b - np.sqrt(b * b - a * ((o[..., use]**2).sum(-1) - thing["radius"]**2))) / a
            at = o + t[..., None] * d
            flat = at * [1, 0, 1] if thing["shape"] == "cylinder" else at
            keep(t, flat / thing["radius"], np.isfinite(t) & ((at[..., 1] <= thing["height"]) & (at[..., 1] >= 0) if "height" in thing else True))
            if "height" in thing:                         # the flat top of the cylinder
                t = (thing["height"] - o[..., 1]) / d[..., 1]
                at = o + t[..., None] * d
                keep(t, (0, 1, 0), (at[..., use]**2).sum(-1) <= thing["radius"]**2)
    return far, n


def render(scene):
    d = rays()
    things = [dict(name="table", shape="table", at=(0, 0, 0), colour=(.52, .46, .40))] + scene
    found = [hit(t, EYE, d) for t in things]
    depth = np.stack([f[0] for f in found])
    number = np.where(np.isfinite(depth.min(0)), depth.argmin(0), 0)         # 0 = table, 1... = things of the record
    z = depth.min(0)
    n = np.take_along_axis(np.stack([f[1] for f in found]), number[None, ..., None], 0)[0]
    colour = np.array([t["colour"] for t in things])[number]
    at = EYE + (z[..., None] - 1e-3) * d
    shade = np.any([np.isfinite(hit(t, at, np.broadcast_to(LAMP, d.shape))[0]) for t in scene], 0)
    light = .35 + .65 * np.clip((n * LAMP).sum(-1), 0, 1) * ~shade
    return colour * light[..., None], number, z, [np.isfinite(f[0]) for f in found]


def box(mask):
    """Edge coordinates [x1, y1, x2, y2]: the upper edges are not included."""
    rows, columns = np.flatnonzero(mask.any(1)), np.flatnonzero(mask.any(0))
    return [int(columns[0]), int(rows[0]), int(columns[-1]) + 1, int(rows[-1]) + 1]


def iou(a, b):
    area = lambda r: max(0, r[2] - r[0]) * max(0, r[3] - r[1])
    shared = area([max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])])
    return shared / (area(a) + area(b) - shared)


if __name__ == "__main__":
    picture, number, z, alone = render(SCENE)
    save = lambda name, a: Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).save(f"scene-{name}.png")
    save("picture", picture**(1 / 2.2))
    save("objects", np.array([(.10, .10, .11), (.91, .79, .48), (.88, .48, .25), (.45, .62, .86)])[number])
    near, far = z.min(), 80
    save("depth", 1 - np.clip((z - near) / (far - near), 0, 1) * .85)
    for i, thing in enumerate(SCENE, 1):
        seen, whole = box(number == i), box(alone[i])
        print(f"{thing['name']:5} visible box {seen}   whole-object box {whole}   box IoU {iou(seen, whole):.2f}"
              f"   pixels seen {int((number == i).sum())} of {int(alone[i].sum())}   nearest {z[number == i].min():.0f} cm")
    print("a tin on a small grid: visible [1, 1, 2, 5], whole [1, 1, 5, 5], box IoU", iou([1, 1, 2, 5], [1, 1, 5, 5]))
