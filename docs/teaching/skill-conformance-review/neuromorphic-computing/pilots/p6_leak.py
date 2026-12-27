"""Pilot 6: is the 3-bit failure with coarse state a stuck leak? Decay rounded toward zero instead."""
import sys, time
import numpy as np
import snnlib as L, chiplib as C
t0 = time.process_time()
w = int(sys.argv[1])
te = L.make_world(w + 500, 2000); x, y = L.raster(te[0]), te[1]
sp = np.load(f"p1_spike_{w}.npz")
B = C.rnd(np.exp(-1/5.0) * 4096) / 4096
print("V decay factor", B, "values v with rnd(v*B)==v:", [v for v in range(1, 12) if C.rnd(v * B) == v])
for bits in (4, 3):
    for f in (0, 6):
        for dr in ("nearest", "zero"):
            s, n = C.chip_forward(x, sp["W_in"], sp["W_out"], bits=bits, state_frac=f, decay_round=dr, return_counts=True)
            print(f"bits {bits} f {f} decay {dr}: acc {C.acc(s, y):.4f} hidden spikes/cell {n.mean():.3f}")
s, n = C.chip_forward(x, sp["W_in"], sp["W_out"], return_counts=True)
print("float: hidden spikes/cell", n.mean())
print("cpu_s", time.process_time() - t0)
