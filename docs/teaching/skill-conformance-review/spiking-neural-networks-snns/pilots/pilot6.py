import sys, time, numpy as np, snnlib as L

tm, y, _ = L.make_world(21, 6000, V_SIZE=3, JIT_MS=1.0)
tv, yv, _ = L.make_world(22, 1000, V_SIZE=3, JIT_MS=1.0)
x, xv = L.raster(tm), L.raster(tv)
for arg in sys.argv[1:]:
    ts, tmm, hid = arg.split(",")
    L.TAU_SYN, L.TAU_MEM = float(ts), float(tmm)
    t1 = time.process_time(); log = []
    W1, W2 = L.train(x, y, xv, yv, H=32, steps=3000, lr=0.01, beta_s=1.0, log=log, train_hidden=(hid == "1"))
    _, (Vs, Ss, Os) = L.forward(xv[:300], W1, W2, keep=True)
    print(f"tau_syn {ts} tau_mem {tmm} train_hidden {hid} cpu {time.process_time() - t1:.0f} hidden spikes/cell/trial {Ss.sum(0).mean():.2f}",
          [(a, round(c, 3)) for a, b, c in log][2::3], flush=True)
