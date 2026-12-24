"""Practice 7: flag the figures whose map for the left wrist has two serious bumps.
`left-wrist-maps.npz` holds 600 saved maps of the map-loss network for new figures (seed 105)."""
import sys
from pathlib import Path

import numpy as np

FILE = Path(__file__).parent / "left-wrist-maps.npz"


def make(rate, steps):
    import figures
    from score_pose import load
    from train_pose import predict
    img, joints, _, _, covered = figures.pictures(105, 600)
    maps = predict(load("map", rate, 0, steps), img)[:, 5].numpy()
    np.savez_compressed(FILE, maps=(100 * maps).round().astype(np.int16), covered=covered,
                        apart=np.linalg.norm(joints[:, 5] - joints[:, 6], axis=1))


def second_bump(h, reach=3):
    """height of the best cell more than `reach` cells away from the highest, as a share of the highest"""
    r, c = np.unravel_index(h.argmax(), h.shape)
    rows, cols = np.indices(h.shape)
    return h[np.maximum(abs(rows - r), abs(cols - c)) > reach].max() / h.max()


if __name__ == "__main__":
    if len(sys.argv) == 3:
        make(float(sys.argv[1]), int(sys.argv[2]))
    d = np.load(FILE)
    share, covered = np.array([second_bump(h) for h in d["maps"].astype(float)]), d["covered"]
    far = d["apart"] >= 20  # nearer wrists share one bump, so no flag can be expected
    first, rest = np.arange(600) < 300, np.arange(600) >= 300

    def rates(limit, rows):
        flag = share > limit
        return [(flag & rows & m).sum() for m in (covered & far, ~covered)], [(rows & m).sum() for m in (covered & far, ~covered)]
    best = max(np.arange(.1, .95, .05), key=lambda v: rates(v, first)[0][0] / rates(v, first)[1][0] - rates(v, first)[0][1] / rates(v, first)[1][1])
    for name, rows in (("first 300, used to choose", first), ("other 300", rest)):
        (a, b), (n, m) = rates(best, rows)
        print(f"{name}: limit {best:.2f} | covered heads flagged {a} of {n} | open heads flagged {b} of {m}")
