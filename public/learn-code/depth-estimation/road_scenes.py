"""Draw simple road scenes and know the depth of every pixel exactly.

A flat road, two to five standing boxes and a sky. Camera frame: X right, Y down, Z forward.
Camera 1 stands at the origin, `HEIGHT` metres above the road. No photograph is used.
"""
import numpy as np

W, H = 96, 64                    # size of the small pictures used for training
CU, CV = (W - 1) / 2, (H - 1) / 2
HEIGHT = 1.5                     # camera height above the road, metres
FAR = 80.0                       # pixels beyond this distance, and the sky, get no label
# width, height, length in metres: car-like, person-like, van-like, post-like boxes
KINDS = np.array([(1.8, 1.5, 4.0), (0.6, 1.7, 0.5), (2.5, 3.0, 7.0), (0.5, 0.9, 0.5)])


def random_scene(rng, nearest=4.0):
    boxes = []
    for _ in range(rng.integers(2, 6)):
        width, height, length = KINDS[rng.integers(4)] * rng.uniform(0.9, 1.1, 3)
        z = np.exp(rng.uniform(np.log(nearest), np.log(40)))      # front face
        x = rng.uniform(-0.5, 0.5) * z
        boxes.append(dict(x=x, z=z, size=(width, height, length), phase=rng.uniform(0, 6, 4), colour=rng.uniform(0.3, 1, 3)))
    return dict(boxes=boxes, phase=rng.uniform(0, 6, 4), tone=rng.uniform(0.3, 0.7, 3))


def pattern(a, b, phase, blur_a, blur_b):
    """Surface texture in metres. Waves finer than a pixel's footprint fade, as in a real camera."""
    wave = lambda k, t, p, blur: np.sin(k * t + p) * np.exp(-0.5 * (k * blur) ** 2)
    return 0.5 + 0.3 * wave(3.1, a, phase[0], blur_a) * wave(2.3, b, phase[1], blur_b) \
               + 0.2 * wave(7.7, a, phase[2], blur_a) * wave(6.1, b, phase[3], blur_b)


def render(scene, f, pitch=0.0, camera=(0.0, 0.0), world=(1.0, 1.0), size=(W, H)):
    """Picture (H, W, 3) in 0..1 and depth Z (H, W); the sky has infinite depth.

    pitch   radians, positive when the camera looks down
    camera  metres moved (right, forward) from its first place
    world   factors that enlarge the whole world, camera height included: (X and Y, Z)
    """
    across, along = world
    w, h = size
    u, v = np.meshgrid(np.arange(w), np.arange(h))
    xn, yn = (u - (w - 1) / 2) / f, (v - (h - 1) / 2) / f
    c, s = np.cos(pitch), np.sin(pitch)
    # Ray of each pixel in the road's frame. A step of 1 along it adds 1 metre of Z in the camera's frame.
    ray = (xn, c * yn + s, c - s * yn)
    eye = (camera[0], 0.0, camera[1])
    ground = HEIGHT * across
    sky = np.stack([0.65 + 0.1 * (v / (h - 1) - 0.5), np.full_like(xn, 0.75), np.full_like(xn, 0.9)], -1)
    with np.errstate(divide='ignore', invalid='ignore', over='ignore'):
        Z = np.where(ray[1] > 1e-6, ground / ray[1], np.inf)
        t = np.where(np.isfinite(Z), Z, 0)
        x, z = (eye[0] + t * ray[0]) / across, (eye[2] + t * ray[2]) / along
        value = pattern(x, z, scene['phase'], 0.5 * t / f / across, 0.5 * t * t / (f * ground) / along)
        image = np.where(np.isfinite(Z)[..., None], scene['tone'] * (0.7 + 0.6 * (value[..., None] - 0.5)), sky)
        for box in scene['boxes']:
            bw, bh, bl = box['size']
            low = ((box['x'] - bw / 2) * across, ground - bh * across, box['z'] * along)
            high = ((box['x'] + bw / 2) * across, ground, (box['z'] + bl) * along)
            enter, leave, side = np.full(u.shape, -np.inf), np.full(u.shape, np.inf), np.zeros(u.shape, int)
            for axis in range(3):
                d = np.where(np.abs(ray[axis]) < 1e-9, 1e-9, ray[axis])
                a, b = (low[axis] - eye[axis]) / d, (high[axis] - eye[axis]) / d
                first, last = np.minimum(a, b), np.maximum(a, b)
                side = np.where(first > enter, axis, side)
                enter, leave = np.maximum(enter, first), np.minimum(leave, last)
            hit = (enter < leave) & (enter > 0) & (enter < Z)
            if not hit.any():
                continue
            t, face, d = enter[hit], side[hit], [axis[hit] for axis in ray]
            px, py, pz = eye[0] + t * d[0], t * d[1], eye[2] + t * d[2]
            blur = 0.5 * t / f                                          # metres covered by one pixel, facing us
            slant = blur * t / np.maximum(np.abs(px - eye[0]), 1e-6)     # and along a side wall
            value = np.where(face == 0, pattern(pz / along, py / across, box['phase'], slant / along, blur / across),
                             pattern(px / across, py / across, box['phase'], blur / across, blur / across))
            shade = np.choose(face, [0.7, 1.1, 1.0])
            image[hit] = np.clip(box['colour'] * (shade * (0.75 + 0.5 * (value - 0.5)))[:, None], 0, 1)
            Z[hit] = t
    return image, Z


def road_depth(f, pitch=0.0):
    """Depth of the empty road in every row; infinite at and above the horizon."""
    down = np.cos(pitch) * (np.arange(H) - CV) / f + np.sin(pitch)
    with np.errstate(divide='ignore'):
        return np.where(down > 1e-6, HEIGHT / down, np.inf)


def dataset(count, seed, f=None, pitch=0.0, turned=None, noise=0.02):
    """`count` noisy pictures (uint8), their depths, focal lengths and tilts (radians).

    f None: a random focal length between 60 and 120 px for every picture.
    pitch: random tilt within that many degrees. turned: one fixed tilt in degrees for all pictures.
    """
    rng = np.random.default_rng(seed)
    images, depths, focals, tilts = [], [], [], []
    for _ in range(count):
        scene = random_scene(rng)
        focal = np.exp(rng.uniform(np.log(60), np.log(120))) if f is None else f
        tilt = rng.uniform(-pitch, pitch) if turned is None else turned
        image, Z = render(scene, focal, np.radians(tilt))
        image = np.clip(image + rng.normal(0, noise, image.shape), 0, 1)
        images.append((image * 255).round().astype(np.uint8)); depths.append(Z.astype(np.float32))
        focals.append(focal); tilts.append(np.radians(tilt))
    return np.array(images), np.array(depths), np.array(focals, dtype=np.float32), np.array(tilts)


def views(count, seed, noise=0.02, f=90.0):
    """Three pictures of each static scene: camera 1, camera moved 0.5 m right, camera moved 1 m forward."""
    rng = np.random.default_rng(seed)
    pictures, depths = [[], [], []], []
    for _ in range(count):
        scene = random_scene(rng, nearest=5.0)
        for k, camera in enumerate([(0.0, 0.0), (0.5, 0.0), (0.0, 1.0)]):
            image, Z = render(scene, f, camera=camera)
            image = np.clip(image + rng.normal(0, noise, image.shape), 0, 1)
            pictures[k].append((image * 255).round().astype(np.uint8))
            if k == 0:
                depths.append(Z.astype(np.float32))
    return [np.array(p) for p in pictures], np.array(depths)


if __name__ == '__main__':
    scene = random_scene(np.random.default_rng(4))
    image, Z = render(scene, 90)
    seen = np.isfinite(Z)
    print(f'picture {image.shape}, nearest {Z.min():.2f} m, sky {100 * (~seen).mean():.0f}% of the pixels')
    for name, f, world in [('whole world twice as large', 90, (2, 2)), ('twice the focal length, world twice as long', 180, (1, 2))]:
        image2, Z2 = render(scene, f, world=world)
        ratio = (Z2 / np.where(seen, Z, 1))[seen]
        print(f'{name}: largest colour difference {np.abs(image2 - image).max():.6f}, '
              f'depths {ratio.min():.4f} to {ratio.max():.4f} times the first')
    image2, Z2 = render(scene, 180)
    print(f'twice the focal length, same world: largest colour difference {np.abs(image2 - image).max():.3f}')
