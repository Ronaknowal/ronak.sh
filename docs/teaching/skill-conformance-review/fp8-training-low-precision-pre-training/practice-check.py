"""Recompute the changed practice answers with the lesson's own fp8_formats.py and check
that the lesson's labs cannot reach the practice setups.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/fp8-training-low-precision-pre-training/practice-check.py
"""
import itertools
import pathlib
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "public/learn-code/fp8-training"))
from fp8_formats import DelayedScale, decode, encode, grouped_roundtrip, quantize, step_cost  # noqa: E402

out = {}
# P1: decode E5M2 1 10000 11 (same bits read as E4M3FN for the contrast) and round -2.375 (tie between -2.25 and -2.5).
out["p1_decode_e5m2"] = float(decode([0b11000011], "e5m2")[0])
out["p1_same_bits_e4m3"] = float(decode([0b11000011])[0])
out["p1_round"] = (int(encode([-2.375])[0]), float(quantize([-2.375])[0]))
assert out["p1_decode_e5m2"] == -3.5 and out["p1_same_bits_e4m3"] == -2.75 and out["p1_round"] == (194, -2.5)
# BitLab decodes only E4M3FN; RoundingLab's E5M2 grid spans 0.75..1.5; fp8_formats.py main() prints no E5M2 code.

# P3: 6 x 4 ones with 50,000 at (row 1, col 4) and -2,000 at (row 5, col 1).
x = np.ones((6, 4)); x[0, 3] = 50000; x[4, 0] = -2000
ones = np.abs(x) == 1
p3 = {}
for name, block in [("tensor", (6, 4)), ("row", (1, 4)), ("block", (3, 2))]:
    restored, scales = grouped_roundtrip(x, block)
    gid = np.arange(scales.size).reshape(scales.shape).repeat(block[0], 0).repeat(block[1], 1)
    outlier_groups = set(gid[~ones].tolist())
    exposed = int(sum(1 for i, j in zip(*np.nonzero(ones)) if gid[i, j] in outlier_groups))
    p3[name] = {"scales": int(scales.size), "exposed_ones": exposed,
                "bytes_fp32": 24 + 4 * int(scales.size), "bytes_e8m0": 24 + int(scales.size),
                "one_reconstructs_to": sorted({round(float(v), 6) for v in restored[ones]})}
out["p3"] = p3
assert [p3[k]["exposed_ones"] for k in ("tensor", "row", "block")] == [22, 6, 10]
assert [p3[k]["bytes_fp32"] for k in ("tensor", "row", "block")] == [28, 48, 40]
assert [p3[k]["bytes_e8m0"] for k in ("tensor", "row", "block")] == [25, 30, 28]
assert p3["tensor"]["one_reconstructs_to"] == [1.089914]

# P4: window 4, margin 1, after [2, 16, 2, 2], four arriving maxima of 2.
d = DelayedScale(window=4, margin=1)
for a in [2, 16, 2, 2]:
    d.step([a])
d2 = DelayedScale.restore(d.state())
scales = [d2.step([2])[1]["scale"] for _ in range(4)]
out["p4"] = [s * 448 for s in scales]
assert np.allclose(out["p4"], [32, 32, 4, 4])

# P8: f = 0.37, r = 3.5, h = 0.31.
c = step_cost(0.37, 3.5, 0.31)
out["p8"] = (round(c["new_time_over_old"], 4), round(c["speedup"], 4))
assert out["p8"] == (1.0457, 0.9563)

# Lab reach: CostLab grids are f in 0..1 step .05, r in 1..4 step .25, h in 0..0.5 step .025.
reach = [(f, r, h) for f, r, h in itertools.product(np.arange(21) * .05, 1 + np.arange(13) * .25, np.arange(21) * .025)
         if round(1 - f + f / r + h, 4) == 1.0457 or round(1 / (1 - f + f / r + h), 4) == 0.9563]
out["costlab_states_printing_p8"] = len(reach)
assert not reach
# HistoryLab has no margin control and only maxima 0, 1 and 8; GroupLab and TransposeLab are fixed 4 x 4
# tensors with outliers 1, 100 or 100,000; RoundingLab spans 0.875..1.375. None reaches the setups above.
print(out)
