import sys, time, numpy as np, snnlib as L, rivals as R

part = sys.argv[1]
tm, y, _ = L.make_world(21, 6000, V_SIZE=3, JIT_MS=1.0)
tv, yv, _ = L.make_world(22, 1000, V_SIZE=3, JIT_MS=1.0)
x, xv = L.raster(tm), L.raster(tv)
L.TAU_SYN, L.TAU_MEM = 1.0, 5.0
if part == "fd":
    L.SMOOTH = 2.0
    W1, W2 = L.init(1, 16, 8, 2)
    xs, ys = x[:32].astype(float), y[:32]
    loss, dW1, dW2, _ = L.loss_grad(xs, ys, W1, W2, 1.0)
    rng = np.random.default_rng(0)
    for _ in range(4):
        i, j = rng.integers(16), rng.integers(8); e = 1e-5
        Wp = W1.copy(); Wp[i, j] += e; Wm = W1.copy(); Wm[i, j] -= e
        fd = (L.loss_grad(xs, ys, Wp, W2, 1.0)[0] - L.loss_grad(xs, ys, Wm, W2, 1.0)[0]) / (2 * e)
        print("W1", i, j, "bptt", dW1[i, j], "fd", fd)
elif part == "twin":
    for sm in map(float, sys.argv[2:]):
        L.SMOOTH = sm
        t1 = time.process_time(); log = []
        W1, W2 = L.train(x, y, xv, yv, H=32, steps=3000, lr=0.01, beta_s=1.0, log=log)
        print(f"twin smooth {sm} cpu {time.process_time() - t1:.0f}", [(a, round(c, 3)) for a, b, c in log][2::3], flush=True)
elif part == "table":
    q = lambda t: (np.floor(t / L.DT) + 0.5) * L.DT
    tt, yt, _ = L.make_world(23, 2000, V_SIZE=3, JIT_MS=1.0)
    for w in (1, 2, 3, 4):
        a, c, pred = R.fit_logistic(R.pair_table(q(tm), w), y, R.pair_table(q(tv), w), yv)
        print(f"table on 1-ms raster times, w {w}: val {a:.3f} test {(pred(R.pair_table(q(tt), w)) == yt).mean():.3f}", flush=True)
