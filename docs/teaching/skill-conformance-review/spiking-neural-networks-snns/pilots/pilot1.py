import time, sys
import numpy as np
import snnlib as L

t0 = time.process_time()
G = ((0, 1, 2, 3), (4, 5, 6, 7))
for jit in (0.5, 1.0, 2.0):
    for V_SIZE in (3, 4):
        tm, y, _ = L.make_world(1, 2000, V_SIZE=V_SIZE, JIT_MS=jit)
        for win in (2.0, 4.0, 6.0):
            acc = (L.hand_limit(tm, G, win_ms=win, need=V_SIZE) == y).mean()
            print(f"jit {jit} vsize {V_SIZE} win {win}: hand limit {acc:.3f}")
print("cpu", time.process_time() - t0)
sys.stdout.flush()
# one SNN training timing
tm, y, _ = L.make_world(11, 3000, V_SIZE=3, JIT_MS=1.0)
tv, yv, _ = L.make_world(12, 1000, V_SIZE=3, JIT_MS=1.0)
x, xv = L.raster(tm), L.raster(tv)
t1 = time.process_time()
log = []
W1, W2 = L.train(x, y, xv, yv, H=16, steps=400, log=log)
print("train cpu", time.process_time() - t1)
for r in log: print(r)
log = []
W1, W2 = L.train(x, y, xv, yv, H=16, steps=400, log=log, train_hidden=False)
print("fixed hidden"); [print(r) for r in log]
