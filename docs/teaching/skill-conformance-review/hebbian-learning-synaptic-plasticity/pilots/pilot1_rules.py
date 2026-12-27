"""Pilot 1: seven rate rules on the choir. Seed 1 (development)."""
import sys, json, time
import numpy as np
from choir import world, draw, top_eig, cosang, ALTO, TENOR, SOLO, DRONE

t0 = time.process_time()
rng = np.random.default_rng(1)
mu, C = world()
big = draw(np.random.default_rng(999), 400000, mu, C)
Q = big.T @ big / len(big)
Cs = np.cov(big.T)
eQ, lQ = top_eig(Q)
eC, lC = top_eig(Cs)
print("top eigenvalues Q:", np.round(lQ[:3], 3), " C:", np.round(lC[:3], 3))
print("e1(Q) groups alto/tenor/solo/drone:", [round(float(np.mean(eQ[g])), 3) for g in (ALTO, TENOR, SOLO, DRONE)])
print("e1(C) groups:", [round(float(np.mean(eC[g])), 3) for g in (ALTO, TENOR, SOLO, DRONE)])

n = 20000
X = draw(rng, n, mu, C)
w0 = np.full(12, 0.05)


def grp(w):
    return [round(float(np.mean(w[g])), 3) for g in (ALTO, TENOR, SOLO, DRONE)]


def run(rule, eta, **kw):
    w = w0.copy(); xbar = mu.copy() * 0 + X[:200].mean(0); ybar = float(w @ xbar)
    norms = []
    for k, x in enumerate(X):
        y = float(w @ x)
        if rule == "hebb":
            w += eta * y * x
        elif rule == "cov":
            w += eta * (y - ybar) * (x - xbar)
        elif rule == "decay":
            w += eta * (y * x - kw["gamma"] * w)
        elif rule == "clip":
            w = np.clip(w + eta * y * x, 0, kw["wmax"])
        elif rule == "oja":
            w += eta * y * (x - y * w)
        elif rule == "oja_c":
            xc = x - xbar; yc = float(w @ xc)
            w += eta * yc * (xc - yc * w)
        elif rule == "subtr":
            xc = x - xbar; yc = float(w @ xc)
            dw = eta * yc * xc
            free = (w > 0) & (w < kw["wmax"]) | True
            dw = dw - dw.mean()
            w = np.clip(w + dw, 0, kw["wmax"])
        xbar += 0.001 * (x - xbar); ybar += 0.001 * (y - ybar)
        if not np.isfinite(w).all() or np.linalg.norm(w) > 1e12:
            norms.append(float("inf")); break
        if k % 2000 == 0:
            norms.append(round(float(np.linalg.norm(w)), 4))
    return w, norms


out = {}
for name, eta, kw in [("hebb", 1e-4, {}), ("cov", 1e-3, {}), ("decay", 1e-4, {"gamma": 0.98 * lQ[0]}),
                      ("decay", 1e-4, {"gamma": 1.02 * lQ[0]}), ("clip", 1e-4, {"wmax": 1.0}),
                      ("oja", 1e-4, {}), ("oja_c", 1e-3, {}), ("subtr", 1e-3, {"wmax": 0.6})]:
    w, norms = run(name, eta, **kw)
    lab = name + (f"_g{kw['gamma']/lQ[0]:.2f}" if "gamma" in kw else "")
    fin = np.isfinite(w).all()
    out[lab] = dict(groups=grp(w) if fin else None, norms=norms,
                    cos_eQ=cosang(w, eQ) if fin and np.linalg.norm(w) > 0 else None,
                    cos_eC=cosang(w, eC) if fin and np.linalg.norm(w) > 0 else None)
    print(lab, out[lab])
print("cpu s", round(time.process_time() - t0, 1))
