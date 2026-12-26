"""Practice 5. Drawn photographs of fields from a drone, all with north at the top, all taken at noon.

photos(n, seed) gives pictures n x 3 x 32 x 32 and the crop of each field (0, 1, 2: rows 3, 4.5 or 7 pixels apart).
The rows run in any direction. Trees throw their shadow to the north. The camera prints a white mark at the top right.
shadow=False or mark=False leaves one of them out.
"""
import numpy as np

SIZE, SPACING = 32, (3.0, 4.5, 7.0)
_y, _x = np.mgrid[:SIZE, :SIZE].astype(float)


def photos(n, seed, shadow=True, mark=True):
    rng = np.random.default_rng(seed)
    crops, out = rng.integers(0, 3, n), np.empty((n, 3, SIZE, SIZE), np.float32)
    for i, crop in enumerate(crops):
        a, phase = rng.uniform(0, np.pi), rng.uniform(0, 2 * np.pi)
        rows = np.sin(2 * np.pi * (_x * np.cos(a) + _y * np.sin(a)) / SPACING[crop] + phase)
        picture = np.array(rng.uniform((.45, .35, .2), (.75, .6, .4)))[:, None, None] + .09 * rows
        for _ in range(rng.integers(2, 5)):
            cx, cy, r = rng.uniform(3.5, 27.5), rng.uniform(3.5, 27.5), rng.uniform(1.8, 3)
            if shadow:
                picture[:, ((_x - cx) / (.8 * r)) ** 2 + ((_y - cy + 1.5 * r) / (1.5 * r)) ** 2 < 1] *= .55
            picture[:, (_x - cx) ** 2 + (_y - cy) ** 2 < r * r] = np.array([.5, .25, .1])[:, None] * rng.uniform(.7, 1.3)
        if mark:
            picture[:, 2:7, 27:29] = 1; picture[:, 2:4, 25:31] = 1
        out[i] = np.clip(picture + .05 * rng.normal(size=picture.shape), 0, 1)
    return out, crops
