import numpy as np
from lib import hsig

GUARD = 1e-2
SKIPPED = [0]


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
        Hs = np.eye(A.sum()) - MA
        if A.sum() and np.linalg.eigvalsh(Hs).min() < GUARD:
            SKIPPED[0] += 1
            continue
        lam[A] = np.linalg.solve(Hs, dJ[A])
        lh, lo = lam[:H], lam[H:]
        rh, ro = hsig(h[n]), hsig(o[n])
        gW1 += np.outer(lh, x[n]); gb1 += lh
        gW2 += np.outer(lo, rh) + np.outer(ro, lh); gb2 += lo
    m = len(x)
    return [g / m for g in (gW1, gb1, gW2, gb2)]


