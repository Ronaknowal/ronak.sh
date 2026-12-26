"""python -B check_practice.py : the bus line of the practice tasks, computed again with the lesson's own fit()."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/small-codes"))
from shirt import fit
W = np.array([[1, 1, 1, 1.], [1, 2, 3, 4]]); late = np.array([0, 6, 0, 7.])
one, two = np.array([0, 1, 0, 0.]), np.array([0, 1, 0, 1.])
show = lambda t: [np.round(v, 2).tolist() for v in t]
print("1 one step", show(fit(W, late, one, .1, 1)))
print("2 many steps", show(fit(W, late, one, .1, 500)), "other codes that fit stop 2:", [(6 - 2 * r, r) for r in (0, 1, 2, 3)])
print("3 second report", show(fit(W, late, two, .05, 20000)))
print("4 wiring x4: size .1/16", show(fit(4 * W, late, one, .1 / 16, 1)), "left at .1", show(fit(4 * W, late, one, .1, 1)), "second step", show(fit(4 * W, late, one, .1, 2)))
print("5 storage", 10_000 * 64 + 2_000_000, 10_000 * 2_000_000, "longest code:", 2_000_000 // 10_000, "a code of 1,000:", 10_000 * 1_000 / 2_000_000, "models")
