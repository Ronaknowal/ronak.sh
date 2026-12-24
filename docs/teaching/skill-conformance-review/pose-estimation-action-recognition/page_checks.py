"""Numbers on the page that no program prints, computed from the saved answers. Run from the repository root."""
import numpy as np
d = np.load("public/learn-code/pose-action/pose_answers.npz")
b = d["triple_joints"] / 100
L, R = [1, 3, 5, 7, 9, 11], [2, 4, 6, 8, 10, 12]
for run in ("map0", "map1"):
    q = (d[run + "_triples"] / 100).reshape(1000, 3, 13, 2)[:, 0][:, L]
    wrong = np.linalg.norm(q - b[:, L], axis=-1) > np.linalg.norm(q - b[:, R], axis=-1)
    print(run, "head visible: joints on the wrong side", wrong.sum(), "by joint (shoulder ... ankle)", wrong.sum(0))
for run in ("map0", "map1", "point0", "point1"):
    t = d[run + "_t"]
    c = np.histogram(t, 24, (-.3, 1.3))[0]
    print(run, len(t), c.tolist(), "outside", len(t) - c.sum())
