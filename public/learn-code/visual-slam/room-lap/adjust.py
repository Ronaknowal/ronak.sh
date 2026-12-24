"""Bundle adjustment: move cameras and points together until the pictures fit."""
import cv2
import numpy as np
from scipy.sparse import bsr_matrix

F, CENTRE = 800.0, np.array([319.5, 239.5])


def residuals(R, t, X, cam, pt, uv):
    """e = predicted pixel - measured pixel, one row per observation; also the points as the cameras see them."""
    Xc = np.einsum('nij,nj->ni', R[cam], X[pt]) + t[cam]
    return Xc[:, :2] / Xc[:, 2:] * F + CENTRE - uv, Xc


def picture_error(e, bend=2.0):
    """Sum of squares, but only linear beyond 2 pixels, so that a wrong match cannot dominate."""
    n = np.linalg.norm(e, axis=1)
    return np.where(n < bend, n**2, 2 * bend * n - bend**2).sum()


def sum_blocks(index, blocks, count):
    out = np.zeros((count,) + blocks.shape[1:])
    np.add.at(out, index, blocks)
    return out


def adjust(R, t, X, cam, pt, uv, fixed, max_steps=60, settle=1e-5, watch=None):
    """Damped Gauss-Newton. Stops when a step lowers the picture error by less than one part in 100,000.

    fixed: cameras that must not move. watch(R, t, error per observation) is called after every step.
    Returns R, t, X, the number of steps, and whether the run settled before max_steps."""
    R, t, X, mu = R.copy(), t.copy(), X.copy(), 1e-4
    free = np.setdiff1d(np.arange(len(R)), fixed)
    row = np.full(len(R), -1); row[free] = np.arange(len(free))
    moves = row[cam] >= 0
    nc, npt = len(free), len(X)
    e, Xc = residuals(R, t, X, cam, pt, uv)
    cost = picture_error(e)
    if watch: watch(R, t, cost / len(uv))
    for step in range(1, max_steps + 1):
        n = np.linalg.norm(e, axis=1)
        weight = np.where(n < 2, 1, 2 / np.maximum(n, 1e-9)) * (Xc[:, 2] > .01)
        # slopes of the pixel with respect to the point in camera axes, then the world point, then the pose
        J = np.zeros((len(e), 2, 3)); iz = 1 / Xc[:, 2]
        J[:, 0, 0] = J[:, 1, 1] = F * iz
        J[:, 0, 2], J[:, 1, 2] = -F * Xc[:, 0] * iz**2, -F * Xc[:, 1] * iz**2
        Jp = J @ R[cam]
        x, y, z = Xc.T; o = np.zeros(len(x))
        turn = np.stack([o, z, -y, -z, o, x, y, -x, o], 1).reshape(-1, 3, 3)
        Jc = np.concatenate([J @ turn, J], 2)
        wJp, wJc = weight[:, None, None] * Jp, weight[:, None, None] * Jc
        V = sum_blocks(pt, wJp.transpose(0, 2, 1) @ Jp, npt)
        gp = sum_blocks(pt, np.einsum('nki,nk->ni', wJp, e), npt)
        c, p = row[cam][moves], pt[moves]
        U = sum_blocks(c, (wJc.transpose(0, 2, 1) @ Jc)[moves], nc)
        gc = sum_blocks(c, np.einsum('nki,nk->ni', wJc, e)[moves], nc)
        order = np.argsort(c, kind='stable')
        start = np.r_[0, np.cumsum(np.bincount(c, minlength=nc))]
        W = bsr_matrix(((wJc.transpose(0, 2, 1) @ Jp)[moves][order], p[order], start), shape=(6 * nc, 3 * npt))
        while True:                                                       # raise the damping until a step helps
            Vi = np.linalg.inv(V + (mu * np.trace(V, axis1=1, axis2=2)[:, None, None] + 1e-9) * np.eye(3))
            WVi = W @ bsr_matrix((Vi, np.arange(npt), np.arange(npt + 1)), shape=(3 * npt, 3 * npt))
            S = -(WVi @ W.T).toarray()                                    # points eliminated: only cameras left
            for a in range(nc):
                S[6 * a:6 * a + 6, 6 * a:6 * a + 6] += U[a] + mu * np.diag(np.diag(U[a]))
            dc = np.linalg.solve(S, WVi @ gp.ravel() - gc.ravel())
            dp = -np.einsum('pij,pj->pi', Vi, gp + (W.T @ dc).reshape(-1, 3))
            R2, t2 = R.copy(), t.copy()
            for a, k in enumerate(free):
                dR = cv2.Rodrigues(dc[6 * a:6 * a + 3])[0]
                R2[k], t2[k] = dR @ R[k], dR @ t[k] + dc[6 * a + 3:6 * a + 6]
            X2 = X + dp
            e2, Xc2 = residuals(R2, t2, X2, cam, pt, uv)
            cost2 = picture_error(e2)
            if cost2 < cost:
                mu = max(mu / 5, 1e-9); break
            mu *= 5
            if mu > 1e6:
                return R, t, X, step - 1, True                            # no step helps any more
        gain = (cost - cost2) / cost
        R, t, X, e, Xc, cost = R2, t2, X2, e2, Xc2, cost2
        if watch: watch(R, t, cost / len(uv))
        if gain < settle:
            return R, t, X, step, True
    return R, t, X, max_steps, False
