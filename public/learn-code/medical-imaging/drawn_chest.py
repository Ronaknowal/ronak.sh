"""Draws chest volumes with and without nodules, and "scans" them. No picture of a real person is used.

Truth grid: 80 x 192 x 192 voxels of 1.25 x 1 x 1 mm, in HU. Order of axes everywhere: z (slices), y (rows), x (columns).
A nodule is a ball, a vessel is a tube. Both have the same brightness.
"""
import numpy as np

FINE = np.array([1.25, 1.0, 1.0])            # mm
SHAPE = (80, 192, 192)
AIR, FAT, MUSCLE, LUNG = -1000., -100., 45., -850.
Z = ((np.arange(SHAPE[0]) + .5) * FINE[0]).astype('f4')
Y = (np.arange(SHAPE[1]) + .5 - SHAPE[1] / 2).astype('f4')
X = (np.arange(SHAPE[2]) + .5 - SHAPE[2] / 2).astype('f4')
ORIGIN = np.array([0., -SHAPE[1] / 2, -SHAPE[2] / 2])   # mm position of the first voxel's outer corner


def tube(p, q, r):
    """Voxels within r mm of the line from p to q (a ball when p == q): a box of slices, and the voxels inside it."""
    lo, hi = np.minimum(p, q) - r - 1.5, np.maximum(p, q) + r + 1.5
    box = tuple(slice(max(0, int((l - o) // h)), max(0, int((k - o) // h) + 1)) for l, k, h, o in zip(lo, hi, FINE, ORIGIN))
    z, y, x = Z[box[0]][:, None, None], Y[box[1]][None, :, None], X[box[2]][None, None, :]
    d = (q - p).astype('f4'); size = float((d * d).sum())
    t = np.clip(((z - p[0]) * d[0] + (y - p[1]) * d[1] + (x - p[2]) * d[2]) / size, 0, 1) if size else 0.
    return box, (z - p[0] - t * d[0]) ** 2 + (y - p[1] - t * d[1]) ** 2 + (x - p[2] - t * d[2]) ** 2 <= r * r


def direction(rng):
    """Half of the tubes run close to the slice axis, half in any direction."""
    u = rng.normal(size=3)
    if rng.random() < .5:
        u = np.array([1., 0, 0]) + .25 * rng.normal(size=3)
    return u / np.linalg.norm(u)


def inside(p, q, r, lungs, gap):
    """Whole object in one lung, at least gap mm from its wall and from the top and bottom of the volume."""
    if min(p[0], q[0]) - r < gap or max(p[0], q[0]) + r > 100 - gap:
        return False
    return any(all(((e[2] - c) / (a - r - gap)) ** 2 + (e[1] / (b - r - gap)) ** 2 < 1 for e in (p, q))
               for c, a, b in lungs if a - r - gap > 0)


def draw(seed, nodules=None):
    """One drawn patient. nodules: True, False, or None for a fair coin."""
    rng = np.random.default_rng(seed)
    has = bool(rng.random() < .5) if nodules is None else nodules
    z, y, x = Z[:, None, None], Y[None, :, None], X[None, None, :]
    a, b = rng.uniform(84, 92), rng.uniform(62, 72)
    plane = np.full(SHAPE[1:], AIR, 'f4')
    plane[(X[None] / a) ** 2 + (Y[:, None] / b) ** 2 < 1] = FAT
    plane[(X[None] / (a - 8)) ** 2 + (Y[:, None] / (b - 8)) ** 2 < 1] = MUSCLE
    lungs, flat = [], np.zeros(SHAPE[1:], bool)
    for side in (-1, 1):
        c, la, lb = side * 41, rng.uniform(31, 36), rng.uniform(43, 50)
        lungs.append((c, la, lb)); flat |= ((X[None] - c) / la) ** 2 + (Y[:, None] / lb) ** 2 < 1
    plane[flat] = LUNG + rng.normal(0, 15)
    hu = np.repeat(plane[None], SHAPE[0], 0)
    lung = np.repeat(flat[None], SHAPE[0], 0)
    bright = np.zeros(SHAPE, bool)            # vessels and nodules drawn so far
    truth = np.zeros(SHAPE, bool)             # nodules only
    tubes, balls = [], []

    def add(p, q, r):
        box, m = tube(p, q, r); m = m & lung[box]
        hu[box][m & ~bright[box]] = rng.uniform(30, 60); bright[box] |= m
        return box, m

    count, small = int(rng.integers(14, 31)), int(rng.integers(1, 4))
    for _ in range(count - small):            # ordinary vessels; they may cross each other and leave the lung
        r = .5 * np.exp(rng.uniform(np.log(3), np.log(18)))
        c, la, lb = lungs[rng.integers(2)]
        while True:
            turn, far = rng.uniform(0, 2 * np.pi), .85 * np.sqrt(rng.random())
            p = np.array([rng.uniform(0, 100), far * lb * np.sin(turn), c + far * la * np.cos(turn)])
            half = .5 * direction(rng) * max(6 * r, rng.uniform(20, 70))
            if ((p[2] - c) / la) ** 2 + (p[1] / lb) ** 2 < 1:
                break
        add(p - half, p + half, r); tubes.append((*(p - half), *(p + half), r))
    vessels = bright.copy()
    for _ in range(small):                    # one to three small things: balls, or tubes of the same volume
        d = np.exp(rng.uniform(np.log(5), np.log(18)))
        touching = bool(rng.random() < 1 / 3)
        for trial in range(4000):
            if trial and trial % 1000 == 0:
                d *= .8                       # no room: a smaller one
            if has:
                r, half = d / 2, np.zeros(3)
            else:                             # width between 0.45 and 0.6 of the ball's, same volume, at least 3 widths long
                r = d / 2 * rng.uniform(.45, .6)
                half = .5 * direction(rng) * (d ** 3 / 6 - 8 * r ** 3 / 6) / r ** 2
            if touching:                      # start on a vessel and step off it
                box = np.argwhere(vessels[:, ::4, ::4] & lung[:, ::4, ::4]) if trial == 0 else box
                spot = box[rng.integers(len(box))] * [1, 4, 4] * FINE + ORIGIN + .5
                step = rng.normal(size=3); p = spot + step / np.linalg.norm(step) * rng.uniform(.8, 2) * r
            else:
                c, la, lb = lungs[rng.integers(2)]
                p = np.array([rng.uniform(5, 95), rng.uniform(-lb, lb), c + rng.uniform(-la, la)])
            if not inside(p - half, p + half, r, lungs, 3):
                continue
            box2, m = tube(p - half, p + half, r)
            if touching:
                share = (m & bright[box2]).sum() / m.sum()
                ok = .02 < share < .2
            else:
                wide, m2 = tube(p - half, p + half, r + 4)
                ok = not (m2 & bright[wide]).any()
            if ok:
                break
        else:
            raise RuntimeError('no place found')
        box2, m = add(p - half, p + half, r)
        if has:
            truth[box2] |= m; balls.append((*p, 2 * r, touching))
        else:
            tubes.append((*(p - half), *(p + half), r))
    return dict(hu=hu, lung=lung, truth=truth, balls=balls, tubes=tubes, has=has, noise=int(rng.integers(2 ** 31)))


def shares(n, m):
    """Matrix that averages n fine cells into m equal wider ones."""
    e = np.arange(m)[:, None] * n / m, (np.arange(m)[:, None] + 1) * n / m
    k = np.arange(n)[None]
    w = np.clip(np.minimum(e[1], k + 1) - np.maximum(e[0], k), 0, None)
    return (w / w.sum(1, keepdims=True)).astype('f4')


def average(v, slices, side):
    v = v.astype('f4').reshape(slices, SHAPE[0] // slices, *SHAPE[1:]).mean(1)
    w = shares(SHAPE[1], side)
    return w @ v @ w.T


def scan(patient, thick=2.5, pixel=2.0, noise=25.):
    """What a scanner stores, in HU: every voxel is the average of the tissue in it, plus noise.
    The same fine noise pattern is averaged for every scanner, so two scans of one patient differ by the scanner only."""
    slices, side = round(100 / thick), round(192 / pixel)
    grain = np.random.default_rng(patient['noise']).standard_normal(SHAPE, dtype='f4')
    w = shares(SHAPE[1], side)
    spread = float((w[0] ** 2).sum()) / np.sqrt(SHAPE[0] // slices)
    return average(patient['hu'], slices, side) + noise / spread * average(grain, slices, side)


def on_grid(patient, slices=40, side=96):
    """Lung cells (cells wholly inside the lung) and nodule cells (at least half nodule) on a scanner's grid."""
    return average(patient['lung'], slices, side) > .999, average(patient['truth'], slices, side) >= .5


if __name__ == '__main__':
    p = draw(7, True)
    print('drawn patient 7:', len(p['tubes']), 'vessels,', len(p['balls']), 'nodules')
    for b in p['balls']:
        print(f'  nodule {b[3]:.1f} mm wide, {np.pi / 6 * b[3] ** 3 / 1000:.3f} ml,', 'touches a vessel' if b[4] else 'free')
    for name, s in (('scanner A', dict()), ('scanner B', dict(thick=5., pixel=1.5, noise=40.))):
        v = scan(p, **s); print(name, 'stores', v.shape, 'voxels, from', round(float(v.min())), 'to', round(float(v.max())), 'HU')
