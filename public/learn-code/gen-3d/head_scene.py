"""Small 3D scenes, a differentiable renderer and an exact critic of 2D pictures.

A scene is a 16 x 16 x 16 grid over the cube [-1, 1]^3. Every grid point holds a density
and a grey level. x points to the viewer's right, y up and z towards the front camera.
The camera looks at the centre from 16 directions around the y axis, 22.5 degrees apart."""
import math

import torch
from torch.nn import functional as F

N, PIXELS, SAMPLES, VIEWS = 16, 16, 24, 16
STEP = 2.0 / SAMPLES                       # distance between two samples on a ray
line = torch.linspace(-1, 1, N)
Z, Y, X = torch.meshgrid(line, line, line, indexing="ij")


def ray_points():
    """Sample points of all rays: (views, samples, pixels, pixels, 3), nearest sample first."""
    p = (torch.arange(PIXELS) + 0.5) / PIXELS * 2 - 1
    depth = 1 - (torch.arange(SAMPLES) + 0.5) * STEP       # +1 is nearest to the camera
    d, v, u = torch.meshgrid(depth, -p, p, indexing="ij")  # v runs from the top row down
    views = []
    for k in range(VIEWS):
        a = 2 * math.pi * k / VIEWS
        x, z = u * math.cos(a) + d * math.sin(a), -u * math.sin(a) + d * math.cos(a)
        views.append(torch.stack([x, v, z], dim=-1))
    return torch.stack(views)


POINTS = ray_points()


def render(density, grey, views):
    """Pictures (len(views), 16, 16) of one scene, and how much of each ray was stopped."""
    scene = torch.stack([density, grey])[None].expand(len(views), -1, -1, -1, -1)
    at = F.grid_sample(scene, POINTS[views], align_corners=True, padding_mode="zeros")
    alpha = 1 - torch.exp(-at[:, 0] * STEP)                             # stopped inside this step
    clear = torch.cumprod(1 - alpha + 1e-10, dim=1)
    reach = torch.cat([torch.ones_like(clear[:, :1]), clear[:, :-1]], dim=1)   # still travelling
    weight = reach * alpha
    return (weight * at[:, 1]).sum(1), weight.sum(1)


def blob(x, y, z, r):
    return ((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2) < r * r


def make_head(g):
    """A head: skin, two eyes, a mouth and a nose on the front, dark hair on top and behind."""
    u = lambda a, b: a + (b - a) * torch.rand((), generator=g).item()
    rx, ry, rz = u(.55, .68), u(.68, .80), u(.55, .68)
    skin, hair, dark = u(.70, .85), u(.25, .40), u(.02, .10)
    r = (X / rx) ** 2 + (Y / ry) ** 2 + (Z / rz) ** 2
    solid = r < 1
    grey = torch.full_like(X, skin)
    grey[(Z < u(-.05, .10)) | (Y > u(.42, .55))] = hair
    ex, ey, my = u(.20, .28), u(.10, .22), u(-.42, -.30)
    front = Z > .15
    for side in (-1, 1):
        grey[front & (((X - side * ex) / .13) ** 2 + ((Y - ey) / .13) ** 2 < 1)] = dark
    grey[front & (X.abs() < u(.18, .28)) & ((Y - my).abs() < .08)] = dark
    nose = blob(0, -.08, rz, .17)
    grey[nose] = 1.0
    return 30.0 * (solid | nose).float(), grey


def make_pot(g):
    """A pot: a pale cylinder with a dark band and a handle."""
    u = lambda a, b: a + (b - a) * torch.rand((), generator=g).item()
    r, h, body, band = u(.45, .60), u(.45, .65), u(.75, .95), u(.05, .30)
    solid = (X ** 2 + Z ** 2 < r * r) & (Y.abs() < h)
    grey = torch.full_like(X, body)
    grey[(Y - u(-.2, .2)).abs() < .12] = band
    ring = ((X - r - .05) ** 2 + Y ** 2).sqrt()
    handle = ((ring - .25).abs() < .10) & (Z.abs() < .12) & (X > r - .1)
    return 30.0 * (solid | handle).float(), grey


def pictures(scenes):
    """All 16 views of every scene, scaled to [-1, 1]: (scenes, views, 256)."""
    everything = torch.arange(VIEWS)
    return torch.stack([render(d, c, everything)[0].flatten(1) for d, c in scenes]) * 2 - 1
