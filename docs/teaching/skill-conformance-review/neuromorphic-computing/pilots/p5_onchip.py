"""Pilot 5: learning the readout on the chip, one trial at a time, with b-bit weights.
The hidden layer is the trained network's, run on the chip model (8-bit weights, state_frac 6).
Readout: score z = w . n + w0 on the hidden spike counts n of the trial; rule after each trial:
    w <- R(w + eta (y - sigmoid(z)) n),  w0 <- R(w0 + eta (y - sigmoid(z)))
with R = no rounding (float), rounding to the nearest step, or stochastic rounding; weights clipped
to [-WMAX, WMAX] on a grid of 2^b - 1 levels. usage: p5_onchip.py WORLD"""
import sys, time
import numpy as np
import snnlib as L, chiplib as C
from sklearn.linear_model import LogisticRegression

t0 = time.process_time()
w = int(sys.argv[1])
WMAX = 1.0
tr = L.make_world(w, 6000); te = L.make_world(w + 500, 2000)
sp = np.load(f"p1_spike_{w}.npz")
_, ntr = C.chip_forward(L.raster(tr[0]), sp["W_in"], sp["W_out"], bits=8, state_frac=6, return_counts=True)
s_te, nte = C.chip_forward(L.raster(te[0]), sp["W_in"], sp["W_out"], bits=8, state_frac=6, return_counts=True)
ytr, yte = tr[1], te[1]
print("chip readout as trained (8 bits)", C.acc(s_te, yte))
print("mean hidden count per cell", ntr.mean(), "max", ntr.max())
for Cc in (0.01, 0.1, 1.0, 10.0):
    m = LogisticRegression(C=Cc, max_iter=3000).fit(ntr, ytr)
    print(f"off-chip logistic on counts C {Cc}: {m.score(nte, yte):.4f}  max|w| {np.abs(m.coef_).max():.3f}")


def run(bits, mode, eta, seed, passes=1):
    rng = np.random.default_rng(seed)
    q = 2 ** (bits - 1) - 1 if bits else None
    step = WMAX / q if bits else None
    wv = np.zeros(ntr.shape[1] + 1)
    X = np.hstack([ntr, np.ones((len(ntr), 1))])
    for p in range(passes):
        for i in rng.permutation(len(ytr)):
            z = X[i] @ wv
            g = eta * (ytr[i] - 1 / (1 + np.exp(-z))) * X[i]
            new = wv + g
            if bits:
                r = new / step
                if mode == "nearest":
                    k = C.rnd(r)
                else:
                    f = np.floor(r); k = f + (rng.random(r.shape) < (r - f))
                new = np.clip(k, -q, q) * step
            else:
                new = np.clip(new, -WMAX, WMAX)
            wv = new
    Xt = np.hstack([nte, np.ones((len(nte), 1))])
    return float((((Xt @ wv) > 0).astype(int) == yte).mean())


for bits in (None, 8, 6, 4, 3):
    for mode in (("float",) if bits is None else ("nearest", "stochastic")):
        row = [run(bits, mode, eta, w) for eta in (0.001, 0.003, 0.01, 0.03, 0.1, 0.3)]
        print(f"bits {bits} {mode}: " + " ".join(f"{a:.3f}" for a in row), flush=True)
print("cpu_s", time.process_time() - t0)
