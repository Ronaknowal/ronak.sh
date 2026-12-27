"""EP estimate vs the exact gradient of J at the free fixed point (implicit differentiation)."""
import sys, time
import numpy as np
from lib import *

sys.stdout.reconfigure(encoding="utf-8")


def exact_grad(x, t, W1, b1, W2, b2, h, o):
    """dJ/dtheta averaged over the batch, J = 1/2|o0 - t|^2 at the free fixed point (h, o)."""
    H = W1.shape[0]
    gW1 = np.zeros_like(W1); gb1 = np.zeros_like(b1); gW2 = np.zeros_like(W2); gb2 = np.zeros_like(b2)
    tol = 1e-9
    for n in range(len(x)):
        s = np.r_[h[n], o[n]]
        A = (s > tol) & (s < 1 - tol)
        M = np.zeros((H + 2, H + 2)); M[H:, :H] = W2; M[:H, H:] = W2.T
        dJ = np.r_[np.zeros(H), o[n] - t[n]] * A
        MA = M[np.ix_(A, A)]
        lam = np.zeros(H + 2)
        lam[A] = np.linalg.solve(np.eye(A.sum()) - MA, dJ[A])
        lh, lo = lam[:H], lam[H:]
        rh, ro = hsig(h[n]), hsig(o[n])
        gW1 += np.outer(lh, x[n]); gb1 += lh
        gW2 += np.outer(lo, rh) + np.outer(ro, lh); gb2 += lo
    m = len(x)
    return [g / m for g in (gW1, gb1, gW2, gb2)]


def ep_est(x, t, W1, b1, W2, b2, h0, o0, beta, sym, steps, eps):
    if sym:
        hp, op = settle(x, h0, o0, W1, b1, W2, b2, beta, t, steps, eps)
        hm, om = settle(x, h0, o0, W1, b1, W2, b2, -beta, t, steps, eps)
        ha, oa, hb, ob, den = hp, op, hm, om, 2 * beta
    else:
        ha, oa = settle(x, h0, o0, W1, b1, W2, b2, beta, t, steps, eps)
        hb, ob, den = h0, o0, beta
    m = len(x)
    rha, roa, rhb, rob = hsig(ha), hsig(oa), hsig(hb), hsig(ob)
    return [(rha.T @ x - rhb.T @ x) / (den * m), (rha - rhb).mean(0) / den,
            (roa.T @ rha - rob.T @ rhb) / (den * m), (roa - rob).mean(0) / den]


def flat(gs):
    return np.concatenate([g.ravel() for g in gs])


w = make_world(3121, 2000, 2000)
r = np.random.default_rng(5)
# snapshot: train EP briefly
H = 32
# reproduce train_ep but keep weights
o = train_ep(w, epochs=5, beta=0.5, sym=True, lrs=(0.1, 0.05))
W1, W2 = o["W1"], o["W2"]
b1 = np.zeros(H); b2 = np.zeros(2)  # biases not returned; use zero (snapshot is any weight setting)
print("snapshot test acc (with zero biases not exact)", o["test"])
j = r.choice(2000, 64, replace=False)
x, t = w["xtr"][j], onehot(w["ytr"][j])
for steps, eps in ((2000, 0.5), (40, 0.5), (20, 0.5)):
    h0, o0 = settle(x, np.zeros((64, H)), np.zeros((64, 2)), W1, b1, W2, b2, 0.0, t, steps, eps)
    h1, o1 = settle(x, h0, o0, W1, b1, W2, b2, 0.0, t, 10, eps)
    print("free steps", steps, "residual change after 10 more", np.abs(np.r_[(h1 - h0).ravel(), (o1 - o0).ravel()]).max())
    hl, ol = settle(x, np.zeros((64, H)), np.zeros((64, 2)), W1, b1, W2, b2, 0.0, t, 4000, eps)
    g = -flat(exact_grad(x, t, W1, b1, W2, b2, hl, ol))
    for nsteps in (2000, 10):
        for sym in (False, True):
            for beta in (1.0, 0.5, 0.2, 0.1, 0.05, 0.01):
                e = flat(ep_est(x, t, W1, b1, W2, b2, h0, o0, beta, sym, nsteps, eps))
                cos = e @ g / (np.linalg.norm(e) * np.linalg.norm(g))
                rel = np.linalg.norm(e - g) / np.linalg.norm(g)
                print("free %4d nudge %4d sym %d beta %.2f cos %.4f relerr %.4f" % (steps, nsteps, sym, beta, cos, rel))
# finite-difference check of exact gradient on 5 weights of W1
hl, ol = settle(x, np.zeros((64, H)), np.zeros((64, 2)), W1, b1, W2, b2, 0.0, t, 4000, 0.5)
g = exact_grad(x, t, W1, b1, W2, b2, hl, ol)
def J(W1_):
    hh, oo = settle(x, np.zeros((64, H)), np.zeros((64, 2)), W1_, b1, W2, b2, 0.0, t, 4000, 0.5)
    return 0.5 * np.mean(np.sum((oo - t) ** 2, 1))
for k in range(5):
    i, jj = r.integers(H), r.integers(20)
    d = 1e-5; Wp = W1.copy(); Wp[i, jj] += d; Wm = W1.copy(); Wm[i, jj] -= d
    print("fd", (J(Wp) - J(Wm)) / (2 * d), "exact", g[0][i, jj])
