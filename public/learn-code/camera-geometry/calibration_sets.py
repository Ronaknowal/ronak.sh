"""Five sets of board pictures, one true camera: which set recovers it, and which error shows that?

Corners are simulated with 0.2 px of noise per direction. Run with --save for the page's data.
"""
import json
import sys
import cv2
import numpy as np
from camera_core import BOARD, K, LENS, library_calibration, project, random_views

NOISE = 0.2
SETS = {   # number of pictures, tilt (60 to 100% of it is used), distance in metres, spread over the picture
    "nearly flat": (12, 3, (0.38, 0.42), 0.4),
    "nearly flat, moved": (12, 3, (0.3, 0.8), 0.6),
    "tilted": (12, 45, (0.3, 0.6), 0.9),
    "tilted, 4 only": (4, 45, (0.3, 0.6), 0.9),
    "tilted, central": (12, 45, (0.9, 1.1), 0.15),
}
NEW = (12, 45, (0.3, 0.6), 0.9)

def corners(rng, *plan):
    return [project(BOARD, R, t, lens=LENS) + rng.normal(0, NOISE, (54, 2)) for R, t in random_views(rng, *plan)]

def new_view_errors(camera, lens, pictures):
    """Give each unseen picture its best pose; return the errors left and where they are."""
    left, where = [], []
    for uv in pictures:
        _, turn, t = cv2.solvePnP(BOARD, uv, camera, lens)
        left.append(cv2.projectPoints(BOARD, turn, t, camera, lens)[0][:, 0] - uv)
        where.append(np.linalg.norm(uv - K[:2, 2], axis=1))
    return np.concatenate(left), np.concatenate(where)

rms = lambda e: float(np.sqrt((e ** 2).sum(1).mean()))
true_lens = np.array([*LENS, 0, 0, 0.0])
saved = {}
print("medians over 20 repetitions; errors are RMS distances in pixels\n")
print(f"{'set':20s} {'fit':>6s} {'new':>6s} | {'f off by':>8s} {'worst':>6s} | {'k2 off':>6s} | {'reach':>5s} | "
      f"{'new, by distance from centre':>28s} | {'true lens':>9s}")
print(f"{'':20s} {'':6s} {'views':>6s} | {'':8s} {'':6s} | {'':6s} | {'':5s} | {'<100':>8s} {'100-200':>9s} {'>200':>9s} | {'put in':>9s}")
for name, plan in SETS.items():
    rows = []
    for seed in range(20):
        seen = corners(np.random.default_rng(seed), *plan)
        unseen = corners(np.random.default_rng(1000 + seed), *NEW)
        fit, camera, lens, turns, shifts = library_calibration(seen)
        e, r = new_view_errors(camera, lens, unseen)
        repaired, _ = new_view_errors(camera, true_lens, unseen)
        reach = max(np.linalg.norm(uv - K[:2, 2], axis=1).max() for uv in seen)
        rows.append([fit, rms(e), abs(camera[0, 0] - 800), abs(lens.ravel()[1] - LENS[1]), reach,
                     rms(e[r < 100]), rms(e[(r >= 100) & (r < 200)]), rms(e[r >= 200]), rms(repaired)])
        if seed == 0 and name in ("nearly flat", "tilted"):
            left = [cv2.projectPoints(BOARD, a, b, camera, lens)[0][:, 0] - uv for a, b, uv in zip(turns, shifts, seen)]
            saved[name] = {"f": round(camera[0, 0], 1), "fit": round(fit, 3), "new": round(rms(e), 3),
                           "corners": np.concatenate(seen).round(1).tolist(), "errors": np.concatenate(left).round(3).tolist()}
    m, worst = np.median(rows, 0), np.max(rows, 0)
    print(f"{name:20s} {m[0]:6.3f} {m[1]:6.3f} | {m[2]:8.2f} {worst[2]:6.1f} | {m[3]:6.2f} | {m[4]:5.0f} | "
          f"{m[5]:8.3f} {m[6]:9.3f} {m[7]:9.3f} | {m[8]:9.3f}")

print(f"\nnoise alone, as an RMS distance: {NOISE * 2 ** 0.5:.3f} px")
print(f"after 78 fitted numbers have absorbed part of 1296 errors: {NOISE * 2 ** 0.5 * (1 - 78 / 1296) ** 0.5:.3f} px")
if "--save" in sys.argv:
    json.dump(saved, open("two-calibrations.json", "w"), separators=(",", ":"))
