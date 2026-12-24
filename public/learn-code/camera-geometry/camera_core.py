"""The camera model used by the other programs: rotation, lens, projection and a flat board."""
import cv2
import numpy as np

SIZE = (640, 480)                                   # width, height in pixels
K = np.array([[800, 0, 319.5], [0, 800, 239.5], [0, 0, 1.0]])
LENS = np.array([-0.25, 0.08])                      # k1, k2 of the simulated lens

def rotation(axis_angle_degrees):
    """Rotation matrix from an axis whose length is the angle in degrees."""
    return cv2.Rodrigues(np.radians(np.asarray(axis_angle_degrees, float)))[0]

def distort(xy, lens=LENS):
    """Bend normalised coordinates (x_n, y_n) outwards or inwards."""
    r2 = (xy ** 2).sum(-1, keepdims=True)
    return xy * (1 + lens[0] * r2 + lens[1] * r2 ** 2)

def undistort(xy_bent, lens=LENS, steps=20):
    """Undo it by repeated division: guess, measure the bending there, correct."""
    xy = xy_bent.copy()
    for _ in range(steps):
        r2 = (xy ** 2).sum(-1, keepdims=True)
        xy = xy_bent / (1 + lens[0] * r2 + lens[1] * r2 ** 2)
    return xy

def project(X, R, t, K=K, lens=None):
    """World points (rows) to pixels: change frame, divide by depth, bend, apply K."""
    X_c = X @ R.T + t
    xy = X_c[:, :2] / X_c[:, 2:]
    if lens is not None:
        xy = distort(xy, lens)
    return xy @ K[:2, :2].T + K[:2, 2]

# A flat board: 9 x 6 inner corners, 25 mm apart, on the plane Z = 0 of its own frame.
SQUARE = 0.025
columns, rows = np.meshgrid(np.arange(9), np.arange(6))
BOARD = np.c_[columns.ravel(), rows.ravel(), np.zeros(54)] * SQUARE

def random_views(rng, count, tilt, distance, spread):
    """Board poses (R, t) whose corners all fall inside the picture.

    Each board is tilted by 60 to 100% of `tilt` degrees; `spread` says how far from
    the middle of the picture its centre may sit.
    """
    poses = []
    while len(poses) < count:
        way = rng.uniform(0, 2 * np.pi)
        angle = tilt * rng.uniform(0.6, 1)
        spin = np.degrees(rng.uniform(-0.3, 0.3))
        R = rotation([angle * np.cos(way), angle * np.sin(way), 0]) @ rotation([0, 0, spin])
        z = rng.uniform(*distance)
        centre = z * np.array([rng.uniform(-spread, spread) * 0.4, rng.uniform(-spread, spread) * 0.3, 1])
        t = centre - R @ BOARD.mean(0)
        uv = project(BOARD, R, t, lens=LENS)
        if (uv > 5).all() and (uv < [634, 474]).all():
            poses.append((R, t))
    return poses

def library_calibration(corners, fixed=cv2.CALIB_FIX_K3 | cv2.CALIB_ZERO_TANGENT_DIST):
    """cv2.calibrateCamera with K, k1 and k2 free: fit RMS, K, all lens numbers, poses."""
    points = [BOARD.astype(np.float32)] * len(corners)
    pictures = [c.astype(np.float32).reshape(-1, 1, 2) for c in corners]
    return cv2.calibrateCamera(points, pictures, SIZE, None, None, flags=fixed)
