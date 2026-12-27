"""Opening pilot: the benchmark cell at three currents, four programs at 0.1 and 1 ms, and the unit slip."""
import sys
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from simlib import simulate, exact_rate

I = np.array([2.26, 1.0, 0.6])
print("exact", exact_rate(I))
for a in ["euler-grid", "exact-grid", "euler-interp", "exact-sub"]:
    for dt in [0.1, 1.0]:
        print(a, dt, np.round(simulate(a, I, dt, 3000.0)[0], 3))
print("slip (tau typed 0.02 in a ms program)", exact_rate(I, tau=0.02))
