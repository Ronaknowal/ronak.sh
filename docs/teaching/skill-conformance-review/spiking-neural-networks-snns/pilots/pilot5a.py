import time, numpy as np, snnlib as L, rivals as R

t0 = time.process_time()
tm, y, _ = L.make_world(21, 6000, V_SIZE=3, JIT_MS=1.0)
tv, yv, _ = L.make_world(22, 1000, V_SIZE=3, JIT_MS=1.0)
tt, yt, _ = L.make_world(23, 2000, V_SIZE=3, JIT_MS=1.0)
G = ((0, 1, 2, 3), (4, 5, 6, 7))
print("hand limit (win 4, need 3) test", (L.hand_limit(tt, G, 4.0, 3) == yt).mean())
a, c, pred = R.fit_logistic(R.counts(tm), y, R.counts(tv), yv)
print("count reader val", a, "test", (pred(R.counts(tt)) == yt).mean())
for bw in (1, 2, 5, 10):
    a, c, pred = R.fit_logistic(R.binned(tm, bw), y, R.binned(tv, bw), yv)
    print(f"bins linear bw {bw}: val {a:.3f} C {c} test {(pred(R.binned(tt, bw)) == yt).mean():.3f}", flush=True)
for w in (1, 2, 3, 5):
    a, c, pred = R.fit_logistic(R.pair_table(tm, w), y, R.pair_table(tv, w), yv)
    print(f"coincidence table w {w}: val {a:.3f} C {c} test {(pred(R.pair_table(tt, w)) == yt).mean():.3f}", flush=True)
for bw in (2, 5):
    a, al, pred = R.fit_mlp(R.binned(tm, bw), y, R.binned(tv, bw), yv, H=32)
    print(f"bins MLP bw {bw}: val {a:.3f} alpha {al} test {(pred(R.binned(tt, bw)) == yt).mean():.3f}", flush=True)
print("cpu", time.process_time() - t0)
