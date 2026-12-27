import time, sys, itertools
import numpy as np, snnlib as L

tm, y, _ = L.make_world(21, 6000, V_SIZE=3, JIT_MS=1.0)
tv, yv, _ = L.make_world(22, 1000, V_SIZE=3, JIT_MS=1.0)
x, xv = L.raster(tm), L.raster(tv)
cfg = sys.argv[1:]
for H, lr, bs in itertools.product((16, 32), (3e-3, 1e-2), (1.0, 5.0)):
    t1 = time.process_time(); log = []
    W1, W2 = L.train(x, y, xv, yv, H=H, steps=1500, lr=lr, beta_s=bs, log=log)
    print(f"H {H} lr {lr} beta_s {bs} cpu {time.process_time() - t1:.0f}",
          [(a, round(c, 3)) for a, b, c in log][2::3], flush=True)
