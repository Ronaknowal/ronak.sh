"""Numbers used in the practice answers. Run from the repository root."""
import sys
import numpy as np
sys.path.insert(0, "public/learn-code/pose-action")
from maps import readings
from oks import oks_per_joint
e = oks_per_joint([7, 12, 5], 4900, [.124, .144, .214])
print("1:", e.round(3), "mean", e.mean().round(3), "levels passed", [round(l, 2) for l in np.arange(.5, 1, .05) if e.mean() >= l], "without the elbow", e[[0, 2]].mean().round(3))
h = np.array([.05, .30, .62, .40, .10, .02, .20, .48, .30, .06])
print("2:", {k: round(v, 1) for k, v in readings(h).items()}, "second / first", round(.48 / .62, 2))
print("3: mirrored x", 96 - 70, 96 - 22)
