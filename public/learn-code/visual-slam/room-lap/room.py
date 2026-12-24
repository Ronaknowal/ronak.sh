"""A made room, a walking camera, and pictures whose true poses are known exactly.

Walls, floor and cupboards carry pasted pictures (brick, gravel, grass, coffee: all CC0,
bundled with scikit-image). Every lap number gives another room, another path and other noise.
"""
import cv2
import numpy as np
import skimage.data

K = np.array([[800, 0, 319.5], [0, 800, 239.5], [0, 0, 1.0]])
WIDTH, HEIGHT, PIXELS_PER_METRE = 640, 480, 260


def poster_wall(rng, height, width, pictures):
    """Grey wall, height x width metres, covered with turned and rescaled cut-outs."""
    h, w = int(height * PIXELS_PER_METRE), int(width * PIXELS_PER_METRE)
    wall = np.full((h, w), 130, np.float32)
    for _ in range(int(height * width * 5)):
        picture = pictures[rng.integers(len(pictures))]
        size, cut = int(rng.uniform(.35, .9) * PIXELS_PER_METRE), int(rng.uniform(100, 380))
        y, x = rng.integers(0, picture.shape[0] - cut + 1), rng.integers(0, picture.shape[1] - cut + 1)
        way = cv2.INTER_AREA if size < cut else cv2.INTER_LINEAR
        patch = cv2.resize(picture[y:y + cut, x:x + cut], (size, size), interpolation=way)
        patch = np.rot90(patch, rng.integers(4)).astype(np.float32)
        patch = (patch - patch.mean()) * rng.uniform(.7, 1.2) + rng.uniform(70, 190)
        top, left = rng.integers(-size // 2, h - size // 2), rng.integers(-size // 2, w - size // 2)
        y0, x0, y1, x1 = max(top, 0), max(left, 0), min(top + size, h), min(left + size, w)
        wall[y0:y1, x0:x1] = patch[y0 - top:y1 - top, x0 - left:x1 - left]
    return cv2.GaussianBlur(np.clip(wall, 0, 255), (0, 0), .7).astype(np.uint8)


class Room:
    def __init__(self, seed):
        rng = np.random.default_rng([seed, 0])
        pictures = [skimage.data.brick(), skimage.data.gravel(), skimage.data.grass(),
                    cv2.cvtColor(skimage.data.coffee(), cv2.COLOR_RGB2GRAY)]
        self.size = x, y = rng.uniform(8.2, 9.8), rng.uniform(6.4, 7.6)
        z, self.sides, self.boxes = 2.6, [], []

        def side(corner, across, down):
            corner, across, down = (np.array(v, float) for v in (corner, across, down))
            texture = poster_wall(rng, np.linalg.norm(down), np.linalg.norm(across), pictures)
            self.sides.append((corner, across, down, texture))

        side((0, 0, z), (x, 0, 0), (0, 0, -z)); side((0, y, z), (x, 0, 0), (0, 0, -z))
        side((0, 0, z), (0, y, 0), (0, 0, -z)); side((x, 0, z), (0, y, 0), (0, 0, -z))
        side((0, 0, 0), (x, 0, 0), (0, y, 0))
        for angle in np.radians(np.arange(0, 360, 24) + rng.uniform(0, 24)):     # cupboards near the walls
            w, d, h = rng.uniform(.35, .6), rng.uniform(.35, .6), rng.uniform(.7, 1.9)
            a, b = x / 2 + .41 * x * np.cos(angle) - w / 2, y / 2 + .39 * y * np.sin(angle) - d / 2
            self.boxes.append((a, b, w, d))
            side((a, b, h), (w, 0, 0), (0, 0, -h)); side((a, b + d, h), (w, 0, 0), (0, 0, -h))
            side((a, b, h), (0, d, 0), (0, 0, -h)); side((a + w, b, h), (0, d, 0), (0, 0, -h))
            side((a, b, h), (w, 0, 0), (0, d, 0))

    def picture(self, R, C, rng, noise=2.0):
        """Follow every pixel's ray to the nearest side; return the grey picture and the true depth."""
        v, u = np.mgrid[0:HEIGHT, 0:WIDTH]
        rays = np.stack([(u - K[0, 2]) / 800, (v - K[1, 2]) / 800, np.ones(u.shape)], -1) @ R
        depth, grey = np.full(u.shape, np.inf), np.full(u.shape, 40.0)
        for corner, across, down, texture in self.sides:
            ends = (np.array([corner, corner + across, corner + down, corner + across + down]) - C) @ R.T
            if (ends[:, 2] < .05).all():
                continue
            r0, r1, c0, c1 = 0, HEIGHT, 0, WIDTH
            if (ends[:, 2] > .05).all():                                  # work only where it can appear
                uv = ends[:, :2] / ends[:, 2:] * 800 + K[:2, 2]
                c0, r0 = np.maximum(np.floor(uv.min(0)), 0).astype(int)
                c1, r1 = np.minimum(np.ceil(uv.max(0)) + 1, (WIDTH, HEIGHT)).astype(int)
                if c1 <= c0 or r1 <= r0:
                    continue
            part = np.s_[r0:r1, c0:c1]
            ray, normal, away = rays[part], np.cross(across, down), C - corner
            with np.errstate(all='ignore'):
                z = -(away @ normal) / (ray @ normal)
                p = (away @ across + z * (ray @ across)) / (across @ across)
                q = (away @ down + z * (ray @ down)) / (down @ down)
            seen = (z > .05) & (z < depth[part]) & (p >= 0) & (p < 1) & (q >= 0) & (q < 1)
            if seen.any():
                h, w = texture.shape
                read = cv2.remap(texture, (p * w - .5).astype(np.float32), (q * h - .5).astype(np.float32),
                                 cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
                grey[part][seen], depth[part][seen] = read[seen], z[seen]
        return np.clip(grey + rng.normal(0, noise, grey.shape), 0, 255).astype(np.uint8), depth


def walk(seed, size, frames=80, once_round=72):
    """True camera path: a little more than one lap, looking outwards. Returns R (world to camera) and C."""
    rng = np.random.default_rng([seed, 1])
    k = np.arange(frames)
    angle = rng.choice([-1, 1]) * 2 * np.pi * k / once_round + rng.uniform(0, 2 * np.pi)
    wobble = rng.uniform(0, 2 * np.pi, 3)
    rx, ry = size[0] * rng.uniform(.16, .19), size[1] * rng.uniform(.14, .17)
    C = np.c_[size[0] / 2 + rx * np.cos(angle), size[1] / 2 + ry * np.sin(angle),
              1.2 + .08 * np.sin(3 * angle + wobble[0]) + .0006 * k]
    R = []
    for heading, tilt in zip(angle + .05 * np.sin(5 * angle + wobble[1]), -.06 + .03 * np.sin(2 * angle + wobble[2])):
        forward = np.array([np.cos(heading) * np.cos(tilt), np.sin(heading) * np.cos(tilt), np.sin(tilt)])
        right = np.array([np.sin(heading), -np.cos(heading), 0])
        R.append(np.stack([right, np.cross(forward, right), forward]))    # rows: the camera's axes
    return np.array(R), C
