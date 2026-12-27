"""Pilot 3: state resolution, searched scale, and the coincidence table at b bits. usage: p3_quant.py WORLD"""
import sys, time
import numpy as np
import snnlib as L, chiplib as C
sys.path.insert(0, "C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/snn")
import rivals as Rv
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

t0 = time.process_time()
w = int(sys.argv[1])
tr = L.make_world(w, 6000); te = L.make_world(w + 500, 2000)
x, y = L.raster(te[0]), te[1]
xs, ys = L.raster(tr[0][:1000]), tr[1][:1000]          # training trials used to choose a scale
sp = np.load(f"p1_spike_{w}.npz")
Wi, Wo = sp["W_in"], sp["W_out"]
c = 5.0 * (1 - np.exp(-1 / 5.0)); co = 20.0 * (1 - np.exp(-1 / 20.0))
for bits in (6, 5, 4, 3):
    r = []
    for f in (0, 3, 6):
        r.append(C.acc(C.chip_forward(x, Wi, Wo, bits=bits, state_frac=f), y))
    # searched clip: scale = frac * max / q, frac chosen on 1000 training trials (state_frac 6)
    q = 2 ** (bits - 1) - 1
    best = None
    for frac in (1.0, 0.8, 0.6, 0.45, 0.35):
        si = frac * np.abs(c * Wi).max() / q; so = frac * np.abs(co * Wo).max() / q
        a_tr = C.acc(C.chip_forward(xs, Wi, Wo, bits=bits, state_frac=6, scale_in=si, scale_out=so), ys)
        if best is None or a_tr > best[0]:
            best = (a_tr, frac, si, so)
    a_clip = C.acc(C.chip_forward(x, Wi, Wo, bits=bits, state_frac=6, scale_in=best[2], scale_out=best[3]), y)
    print(f"bits {bits}: chip f0 {r[0]:.4f} f3 {r[1]:.4f} f6 {r[2]:.4f} | clip frac {best[1]} test {a_clip:.4f}", flush=True)

# coincidence table, row 30's chosen dt_c 3, C 1e-4 (on standardised features); weights folded, then rounded
Xtr, Xte = Rv.pair_table(tr[0], 3), Rv.pair_table(te[0], 3)
sc = StandardScaler().fit(Xtr)
m = LogisticRegression(C=1e-4, max_iter=3000).fit(sc.transform(Xtr), tr[1])
wf = m.coef_[0] / sc.scale_; bf = m.intercept_[0] - (m.coef_[0] * sc.mean_ / sc.scale_).sum()
print("table float", float((((Xte @ wf + bf) > 0).astype(int) == te[1]).mean()))
for bits in (8, 6, 5, 4, 3, 2):
    k, s = C.quantize(wf, bits)
    b_int = C.rnd(bf / s)
    print(f"table {bits} bits", float((((Xte @ k + b_int) > 0).astype(int) == te[1]).mean()))
print("cpu_s", time.process_time() - t0)
