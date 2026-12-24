"""Calibrate a camera from pictures of a flat board, step by step, then with OpenCV.

The pictures are drawn by this program, so the true answer is known.
Run with --save to write one picture and its corners for the page.
"""
import json
import sys
import cv2
import numpy as np
from scipy.optimize import least_squares
from camera_core import BOARD, K, LENS, SIZE, SQUARE, library_calibration, project, random_views, rotation, undistort

FINE = 3                                             # 3 x 3 rays per pixel

def all_rays():
    """The direction seen by every small step of every pixel, with the lens undone."""
    offsets = (np.arange(FINE) + 0.5) / FINE - 0.5
    u, v = np.meshgrid(*[(np.arange(n)[:, None] + offsets).ravel() for n in SIZE])
    bent = (np.c_[u.ravel(), v.ravel()] - K[:2, 2]) / [K[0, 0], K[1, 1]]
    return np.c_[undistort(bent, steps=6), np.ones(u.size)]

def draw(R, t, rays, rng):
    """Picture of the board: average the rays of each pixel, blur a little, add noise."""
    W, H = SIZE
    on_board = rays @ np.linalg.inv(np.c_[R[:, :2], t]).T        # where each ray meets the board
    a, b = (on_board[:, :2] / on_board[:, 2:] / SQUARE + 1).T    # in squares, from the outer corner
    squares = np.where((np.floor(a) + np.floor(b)) % 2 == 0, 30, 220)
    inside = (a >= 0) & (a < 10) & (b >= 0) & (b < 7)
    paper = (a > -1) & (a < 11) & (b > -1) & (b < 8)
    grey = np.where(inside, squares, np.where(paper, 235, 120)).astype(np.float32)
    grey = cv2.GaussianBlur(grey.reshape(H, FINE, W, FINE).mean((1, 3)), (0, 0), 0.8)
    return np.clip(grey + rng.normal(0, 2, grey.shape), 0, 255).astype(np.uint8)

def homography(flat, uv):
    """The 3 x 3 matrix H with (u, v, 1) proportional to H (X, Y, 1), from four or more points."""
    def scaling(p):                                  # centre the points, bring them near size 1
        c, s = p.mean(0), np.sqrt(2) / np.linalg.norm(p - p.mean(0), axis=1).mean()
        return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1]])
    A, B = scaling(flat), scaling(uv)
    p = np.c_[flat, np.ones(len(flat))] @ A.T
    q = np.c_[uv, np.ones(len(uv))] @ B.T
    zero = np.zeros_like(p)
    system = np.r_[np.c_[p, zero, -q[:, :1] * p], np.c_[zero, p, -q[:, 1:2] * p]]
    h = np.linalg.svd(system)[2][-1].reshape(3, 3)   # the direction the system shrinks most
    return np.linalg.inv(B) @ h @ A

def closed_form(Hs):
    """K from two conditions per picture: r1 and r2 are perpendicular and equally long."""
    N = np.array([[2 / 640, 0, -1], [0, 2 / 640, -0.75], [0, 0, 1]])   # pixels to numbers near 1
    def row(h, i, j):                                # h_i^T B h_j written as six numbers times B
        x, y = h[:, i], h[:, j]
        return [x[0] * y[0], x[0] * y[1] + x[1] * y[0], x[1] * y[1],
                x[2] * y[0] + x[0] * y[2], x[2] * y[1] + x[1] * y[2], x[2] * y[2]]
    system = [[0, 1, 0, 0, 0, 0]]                    # no skew
    for H in Hs:
        h = N @ H
        h /= np.linalg.norm(h)
        system += [row(h, 0, 1), np.subtract(row(h, 0, 0), row(h, 1, 1))]
    _, sizes, directions = np.linalg.svd(np.array(system))
    a, b, c, d, e, f = directions[-1]
    B = np.array([[a, b, d], [b, c, e], [d, e, f]])  # B is proportional to K^-T K^-1
    B *= np.sign(a)
    if np.linalg.eigvalsh(B)[0] <= 0:
        return None, sizes
    start = np.linalg.inv(np.linalg.cholesky(B).T)
    return np.linalg.inv(N) @ (start / start[2, 2]), sizes

def pose(K, H):
    """Board pose from K^-1 H, which is proportional to [r1 r2 t]."""
    M = np.linalg.inv(K) @ H
    M *= np.sign(M[2, 2]) / np.linalg.norm(M[:, 0])
    r1 = M[:, 0]
    r2 = M[:, 1] - r1 * (r1 @ M[:, 1])
    r2 /= np.linalg.norm(r2)
    return np.c_[r1, r2, np.cross(r1, r2)], M[:, 2]

def refine(K0, poses, corners):
    """Move f, c, k1, k2 and every pose together until the squared pixel errors are least."""
    start = [K0[0, 0], K0[1, 1], K0[0, 2], K0[1, 2], 0, 0]
    for R, t in poses:
        start += [*cv2.Rodrigues(R)[0].ravel(), *t]
    def errors(p):
        camera = np.array([[p[0], 0, p[2]], [0, p[1], p[3]], [0, 0, 1]])
        return np.concatenate([
            (project(BOARD, cv2.Rodrigues(q[:3])[0], q[3:], camera, p[4:6]) - uv).ravel()
            for q, uv in zip(p[6:].reshape(-1, 6), corners)])
    best = least_squares(errors, start, x_scale="jac", method="lm")
    return best.x[:6], np.sqrt((best.fun ** 2).sum() / (len(best.fun) / 2)), best.x[6:].reshape(-1, 6)

if __name__ == "__main__":
    rng = np.random.default_rng(4)
    poses = random_views(rng, 10, 40, (0.35, 0.6), 0.6)
    rays = all_rays()
    pictures = [draw(R, t, rays, rng) for R, t in poses]
    corners, misses = [], []
    for picture, (R, t) in zip(pictures, poses):
        found, uv = cv2.findChessboardCornersSB(picture, (9, 6))
        assert found
        uv = uv.reshape(-1, 2).astype(float)
        corners.append(uv)
        true = project(BOARD, R, t, lens=LENS)
        misses.append(np.linalg.norm(uv[:, None] - true[None], axis=2).min(1))
    print(f"{len(corners)} pictures, 54 corners each; the finder is off by {np.sqrt(np.mean(np.square(misses))):.3f} px (RMS)")

    Hs = [homography(BOARD[:, :2], uv) for uv in corners]
    K0, sizes = closed_form(Hs)
    print("\ntrue camera     f 800.00 800.00  c 319.50 239.50  k1 -0.250  k2  0.080")
    show = lambda name, k: print(f"{name:15s} f {k[0]:.2f} {k[1]:.2f}  c {k[2]:.2f} {k[3]:.2f}" + (f"  k1 {k[4]:.3f}  k2 {k[5]:6.3f}" if len(k) > 4 else ""))
    show("closed form", [K0[0, 0], K0[1, 1], K0[0, 2], K0[1, 2]])
    fitted, rms, board_poses = refine(K0, [pose(K0, H) for H in Hs], corners)
    show("refined", fitted)
    library = library_calibration(corners)
    show("OpenCV", [library[1][0, 0], library[1][1, 1], library[1][0, 2], library[1][1, 2], *library[2].ravel()[:2]])
    print(f"reprojection RMS: refined {rms:.4f} px, OpenCV {library[0]:.4f} px")

    wrong = cv2.calibrateCamera([(BOARD * 1.04).astype(np.float32)] * 10, [c.astype(np.float32) for c in corners],
                                SIZE, None, None, flags=cv2.CALIB_FIX_K3 | cv2.CALIB_ZERO_TANGENT_DIST)
    print(f"squares entered as 26 mm instead of 25: RMS {wrong[0]:.4f} px, f {wrong[1][0, 0]:.2f}, "
          f"board 1 depth {wrong[4][0][2, 0]:.4f} m instead of {library[4][0][2, 0]:.4f} m")

    print("\nHow many directions can the closed form not see? (singular values, largest = 1)")
    print("ten tilted pictures     ", (sizes / sizes[0]).round(5))
    parallel = [K @ np.c_[(rotation([23, 17, 0]) @ rotation([0, 0, 20 * i]))[:, :2], [0.02 * i, 0.01, 0.4 + 0.1 * i]]
                for i in range(4)]
    sizes = closed_form(parallel)[1]
    print("four parallel boards    ", (sizes / sizes[0]).round(5))

    if "--save" in sys.argv:
        cv2.imwrite("board-view.png", cv2.resize(pictures[0], (320, 240), interpolation=cv2.INTER_AREA))
        json.dump({"corners": corners[0].round(2).tolist()}, open("board-view.json", "w"))
