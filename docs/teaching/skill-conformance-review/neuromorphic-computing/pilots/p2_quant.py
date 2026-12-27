"""Pilot 2: post-training rounding of the trained networks of pilot 1. usage: p2_quant.py WORLD"""
import sys, time
import numpy as np
import snnlib as L, chiplib as C

t0 = time.process_time()
w = int(sys.argv[1])
te = L.make_world(w + 500, 2000)
x, y = L.raster(te[0]), te[1]
sp = np.load(f"p1_spike_{w}.npz"); tw = np.load(f"p1_twin_{w}.npz")
print("float chip model", C.acc(C.chip_forward(x, sp["W_in"], sp["W_out"]), y))
for bits in (8, 6, 5, 4, 3, 2):
    row = []
    for mode in ("nearest", "zero"):
        row.append(C.acc(C.chip_forward(x, sp["W_in"], sp["W_out"], bits=bits, mode=mode, int_state=False), y))
        row.append(C.acc(C.chip_forward(x, sp["W_in"], sp["W_out"], bits=bits, mode=mode, int_state=True), y))
    # twin, weights only, float state
    TW = dict(tau_syn=1.0, tau_m=5.0, lr=0.01, s_tw=1.0, mode="twin")
    S = L.Stack([TW], hidden=32, seed=0)
    qi, si = C.quantize(tw["W_in"], bits); qo, so = C.quantize(tw["W_out"], bits)
    S.W_in[0], S.W_out[0] = qi * si, qo * so
    row.append(float(S.accuracy(x.astype(np.float32), y)[0][0]))
    print(f"bits {bits}: SNN nearest w-only {row[0]:.4f} int {row[1]:.4f} | zero w-only {row[2]:.4f} int {row[3]:.4f} | twin nearest w-only {row[4]:.4f}", flush=True)
print("cpu_s", time.process_time() - t0)
