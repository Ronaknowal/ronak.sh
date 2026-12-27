"""Pilot 4: fine-tuning with rounding in the loop (straight-through), from the trained float network.
usage: p4_qat.py WORLD STEPS LR"""
import sys, time
import numpy as np
import snnlib as L, chiplib as C

t0 = time.process_time()
w, steps, lr = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3])
tr = L.make_world(w, 6000); te = L.make_world(w + 500, 2000)
xtr, ytr = L.raster(tr[0]).astype(np.uint8), tr[1]
x, y = L.raster(te[0]), te[1]
sp = np.load(f"p1_spike_{w}.npz")
c = 5.0 * (1 - np.exp(-1 / 5.0)); co = 20.0 * (1 - np.exp(-1 / 20.0))
cfg = dict(tau_syn=1.0, tau_m=5.0, lr=lr, k_psi=1.0, mode="spike")
for bits in (4, 3, 2):
    S = L.Stack([cfg], hidden=32, seed=w)
    shadow_in = sp["W_in"][None].astype(np.float32).copy(); shadow_out = sp["W_out"][None].astype(np.float32).copy()
    rng = np.random.default_rng(w + 7)
    for k in range(steps):
        qi, si = C.quantize(c * shadow_in, bits); qo, so = C.quantize(co * shadow_out, bits)
        S.W_in = (qi * si / c).astype(np.float32); S.W_out = (qo * so / co).astype(np.float32)
        idx = rng.choice(len(ytr), 128, replace=False)
        loss, gi, go, _ = S.loss_and_grads(xtr[idx], ytr[idx])
        S.W_in, S.W_out = shadow_in, shadow_out
        S.adam((gi, go))
    a6 = C.acc(C.chip_forward(x, shadow_in[0], shadow_out[0], bits=bits, state_frac=6), y)
    a0 = C.acc(C.chip_forward(x, sp["W_in"], sp["W_out"], bits=bits, state_frac=6), y)
    print(f"bits {bits}: rounded after training {a0:.4f}  fine-tuned {steps} steps lr {lr}: {a6:.4f}", flush=True)
print("cpu_s", time.process_time() - t0)
