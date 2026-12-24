"""Two fixed cameras: find how one stands to the other, line up their rows, and read distances."""
import cv2
import numpy as np
from camera_core import BOARD, K, LENS, SIZE, distort, project, random_views, rotation
from two_views import C_2, R, scene, t

lens = np.array([*LENS, 0, 0, 0.0])
rng = np.random.default_rng(1)

# 1. Both cameras photograph the same board. Each picture gives the board's pose in that camera.
seen = []
for R_1b, t_1b in random_views(rng, 40, 45, (0.4, 0.7), 0.6):
    pictures = [project(BOARD, R_1b, t_1b, lens=LENS), project(BOARD, R @ R_1b, R @ t_1b + t, lens=LENS)]
    if (pictures[1] > 5).all() and (pictures[1] < [634, 474]).all() and len(seen) < 12:
        seen.append([uv + rng.normal(0, 0.2, uv.shape) for uv in pictures])

def pair_from_board(points):
    """R = R_2b R_1b^T and t = t_2b - R t_1b, once for each picture pair."""
    turns, shifts = [], []
    for corners in seen:
        (_, a, t_1b), (_, b, t_2b) = [cv2.solvePnP(points, uv, K, lens) for uv in corners]
        turn = cv2.Rodrigues(b)[0] @ cv2.Rodrigues(a)[0].T
        turns.append(cv2.Rodrigues(turn @ R.T)[0].ravel())            # what is left after the true turn
        shifts.append((t_2b - turn @ t_1b).ravel())
    return np.degrees(np.array(turns)), np.array(shifts)

def library_pair(points):
    return cv2.stereoCalibrate([points.astype(np.float32)] * len(seen), [s[0].astype(np.float32) for s in seen],
                               [s[1].astype(np.float32) for s in seen], K, lens, K, lens, SIZE, flags=cv2.CALIB_FIX_INTRINSIC)

turns, shifts = pair_from_board(BOARD)
print("true t (mm)                      ", (1000 * t).round(2), " length", round(1000 * np.linalg.norm(t), 2))
print("one picture pair, t              ", (1000 * shifts[0]).round(2), " turn off by", round(np.linalg.norm(turns[0]), 3), "degrees")
fit = library_pair(BOARD)
off = np.degrees(np.linalg.norm(cv2.Rodrigues(fit[5] @ R.T)[0]))
print(f"cv2.stereoCalibrate, {len(seen)} pairs, t", (1000 * fit[6].ravel()).round(2), " turn off by", round(off, 3), f"degrees; RMS {fit[0]:.3f} px")
wrong = library_pair(BOARD * 1.04)
print("squares entered 4% too large, t  ", (1000 * wrong[6].ravel()).round(2), f" RMS {wrong[0]:.3f} px")

# 2. New axes shared by both cameras: X along the line between them, Z as close to the old one as possible.
b = np.linalg.norm(C_2)
x_axis = C_2 / b
y_axis = np.cross([0, 0, 1], x_axis)
y_axis /= np.linalg.norm(y_axis)
R_1 = np.array([x_axis, y_axis, np.cross(x_axis, y_axis)])      # turns camera 1
R_2 = R_1 @ R.T                                                 # turns camera 2

uv1, uv2 = scene(np.random.default_rng(0), 100)
one = lambda uv: np.c_[uv, np.ones(len(uv))]

def turned(uv, turn):
    q = one(uv) @ np.linalg.inv(K).T @ turn.T @ K.T
    return q[:, :2] / q[:, 2:]

r1, r2 = turned(uv1, R_1), turned(uv2, R_2)
d = r1[:, 0] - r2[:, 0]
Z = K[0, 0] * b / d
X_rect = np.c_[(r1 - K[:2, 2]) / K[0, 0], np.ones(100)] * Z[:, None]
X_1 = X_rect @ R_1                                              # back to camera 1: R_1^T X_rect
print(f"\nrows differ by {np.abs(uv1 - uv2)[:, 1].mean():.1f} px on average before, at most {np.abs(r1 - r2)[:, 1].max():.0e} px after")
again = np.abs(project(X_1, np.eye(3), np.zeros(3)) - uv1).max(), np.abs(project(X_1, R, t) - uv2).max()
print(f"the 3D points, projected again, miss their pixels by at most {max(again):.0e} px")
print(f"depth along the new axis and along camera 1's differ by up to {np.abs(Z - X_1[:, 2]).max():.3f} m, for depths {X_1[:, 2].min():.1f} to {X_1[:, 2].max():.1f} m")

# 3. OpenCV picks its own pair of turns.
out = cv2.stereoRectify(K, np.zeros(5), K, np.zeros(5), SIZE, R, t.reshape(3, 1), flags=cv2.CALIB_ZERO_DISPARITY, alpha=-1)
between = np.degrees(cv2.Rodrigues(out[0] @ R_1.T)[0].ravel())
print("OpenCV's turn, after ours: axis times angle", between.round(6), "degrees")
q1, q2 = [cv2.undistortPoints(uv.reshape(-1, 1, 2), K, None, R=turn, P=P)[:, 0] for uv, turn, P in ((uv1, out[0], out[2]), (uv2, out[1], out[3]))]
Z_cv = -out[3][0, 3] / (q1 - q2)[:, 0]
X_cv = np.c_[(q1 - out[2][:2, 2]) / out[2][0, 0], np.ones(100)] * Z_cv[:, None] @ out[0]
print(f"rows after OpenCV differ by at most {np.abs(q1 - q2)[:, 1].max():.0e} px; back in camera 1 the points agree with ours to {np.abs(X_cv - X_1).max():.0e} m")

# 4. Which source pixel fills one pixel of the straightened picture?
wanted = np.array([[400.0, 200.0]])
ray = one(wanted) @ np.linalg.inv(K).T @ R_1                     # back through the turn
source = distort(ray[:, :2] / ray[:, 2:]) @ K[:2, :2].T + K[:2, 2]
map_u, map_v = cv2.initUndistortRectifyMap(K, lens, R_1, K, SIZE, cv2.CV_32FC1)
print("\nstraightened pixel (400, 200) is read at", source[0].round(2), " OpenCV's map:", (round(float(map_u[200, 400]), 2), round(float(map_v[200, 400]), 2)))

# 5. Errors. The tidy pair of the text: f b = 800 px x 0.12 m = 96.
print("\n  Z     d   | +-0.25 px of noise: spread of Z, rule Z^2/(f b) x 0.25 | exact range for +-1 px")
for Z in (2, 4, 8, 16):
    noisy = 96 / (96 / Z + np.random.default_rng(1).normal(0, 0.25, 400000))
    low, high = np.quantile(noisy, [0.1587, 0.8413])
    print(f"{Z:3d} m {96 / Z:4.0f} px | {(high - low) / 2:8.4f} m {Z * Z / 96 * 0.25:22.4f} m {'':17s} | {96 / (96 / Z + 1):5.2f} to {96 / (96 / Z - 1):5.2f} m")
shift = 800 * np.tan(np.radians(0.1))
print(f"camera 2 turned sideways by 0.1 degree: {shift:.2f} px near the middle; a point at 16 m reads {96 / (6 + shift):.1f} or {96 / (6 - shift):.1f} m")
