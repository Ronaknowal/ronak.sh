import time, numpy as np, snnlib as L
tm, y, _ = L.make_world(11, 3000, V_SIZE=3, JIT_MS=1.0)
tv, yv, _ = L.make_world(12, 1000, V_SIZE=3, JIT_MS=1.0)
x, xv = L.raster(tm), L.raster(tv)
for w1s in (1.0, 2.0):
  for lr in (2e-3, 1e-2):
    L_init = L.init
    W1, W2 = L.init(0, 16, 16, 2, w1_scale=w1s)
    _, (Vs, Ss, Os) = L.forward(xv[:200], W1, W2, keep=True)
    print("w1s", w1s, "init hidden spikes per cell per trial", Ss.sum(0).mean())
    L.init = lambda seed, C, H, K, w1_scale=w1s, w2_scale=1.0: L_init(seed, C, H, K, w1_scale, w2_scale)
    t1 = time.process_time(); log = []
    W1, W2 = L.train(x, y, xv, yv, H=16, steps=600, lr=lr, log=log)
    L.init = L_init
    print("lr", lr, "cpu", round(time.process_time() - t1, 1), [(a, round(b, 3), c) for a, b, c in log])
