"""Pilot 1: train row 30's SNN and twin (row 30's frozen settings) on one world, save weights.
usage: p1_train.py WORLD   (train seed WORLD, 6000 trials; test seed WORLD+500, 2000 trials)"""
import sys, time, json
import numpy as np
import snnlib as L

t0 = time.process_time()
w = int(sys.argv[1])
SPK = dict(tau_syn=1.0, tau_m=5.0, lr=0.03, k_psi=1.0, mode="spike")
TWN = dict(tau_syn=1.0, tau_m=5.0, lr=0.01, s_tw=1.0, mode="twin")
tr = L.make_world(w, 6000); te = L.make_world(w + 500, 2000)
xtr, ytr = L.raster(tr[0]).astype(np.uint8), tr[1]
xte, yte = L.raster(te[0]).astype(np.uint8), te[1]
out = {}
for name, cfg in (("spike", SPK), ("twin", TWN)):
    S = L.Stack([cfg], hidden=32, seed=w)
    L.train(S, xtr, ytr, steps=3000, batch=128, seed=w)
    acc, spk = S.accuracy(xte, yte)
    out[name] = float(acc[0])
    np.savez(f"p1_{name}_{w}.npz", W_in=S.W_in[0], W_out=S.W_out[0])
    print(name, w, f"acc {acc[0]:.4f} spikes/cell {spk[0]:.3f}", flush=True)
print("cpu_s", time.process_time() - t0)
