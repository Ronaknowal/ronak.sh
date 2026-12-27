"""Pilot library: linear-Gaussian state-space model, Kalman filter, RTS smoother, EM, rivals.

Stage-1 pilot code (not final). numpy only, one thread.
Notation: x_t = A x_{t-1} + w_t, w ~ N(0, Q);  y_t = C x_t + d + v_t, v ~ N(0, R)  (R diagonal).
"""
import numpy as np


def rotation(period, rho):
    """One tick of a damped rotation: turn by 2*pi/period, shrink by rho. period=None: no turn."""
    w = 0.0 if period is None else 2 * np.pi / period
    c, s = np.cos(w), np.sin(w)
    return rho * np.array([[c, -s], [s, c]])


def stationary_cov(A, Q, iters=5000):
    P = Q.copy()
    for _ in range(iters):
        Pn = A @ P @ A.T + Q
        if np.max(np.abs(Pn - P)) < 1e-12:
            return Pn
        P = Pn
    return P


def make_world(rng, n_neurons=30, period=10, rho=0.97, noise_sd=2.0, k=2):
    """A k-dim latent (k=2: damped rotation) read by n neurons with Gaussian noise.
    Q is scaled so the latent's stationary variance is 1 per component."""
    A = rotation(period, rho) if k == 2 else rho * np.eye(k)
    Q = (1 - rho ** 2) * np.eye(k)          # rotation is orthogonal: stationary cov = I
    C = rng.normal(0, 1, (n_neurons, k))
    d = rng.normal(0, 0.5, n_neurons)
    R = np.full(n_neurons, noise_sd ** 2)
    return dict(A=A, Q=Q, C=C, d=d, R=R)


def simulate(rng, w, T):
    A, Q, C, d, R = w['A'], w['Q'], w['C'], w['d'], w['R']
    k = A.shape[0]
    P0 = stationary_cov(A, Q)
    x = np.zeros((T, k))
    x[0] = rng.multivariate_normal(np.zeros(k), P0)
    Lq = np.linalg.cholesky(Q)
    for t in range(1, T):
        x[t] = A @ x[t - 1] + Lq @ rng.normal(size=k)
    y = x @ C.T + d + rng.normal(size=(T, len(d))) * np.sqrt(R)
    return x, y


def kalman(y, A, Q, C, d, R, m0=None, P0=None, mask=None):
    """Filter. Returns filtered means/covs, predicted means/covs, innovations, S, loglik.
    mask[t]=False marks a missing reading (whole bin)."""
    T, n = y.shape
    k = A.shape[0]
    m = np.zeros(k) if m0 is None else m0
    P = stationary_cov(A, Q) if P0 is None else P0
    Rm = np.diag(R)
    mf = np.zeros((T, k)); Pf = np.zeros((T, k, k))
    mp = np.zeros((T, k)); Pp = np.zeros((T, k, k))
    innov = np.full((T, n), np.nan); nis = np.full(T, np.nan)
    ll = 0.0
    for t in range(T):
        if t > 0:
            m = A @ m
            P = A @ P @ A.T + Q
        mp[t] = m; Pp[t] = P
        if mask is None or mask[t]:
            e = y[t] - (C @ m + d)
            S = C @ P @ C.T + Rm
            L = np.linalg.cholesky(S)
            Si_e = np.linalg.solve(L.T, np.linalg.solve(L, e))
            K = P @ C.T @ np.linalg.solve(L.T, np.linalg.solve(L, np.eye(n)))
            m = m + K @ e
            P = P - K @ C @ P
            P = 0.5 * (P + P.T)
            innov[t] = e
            nis[t] = e @ Si_e
            ll += -0.5 * (nis[t] + 2 * np.log(np.diag(L)).sum() + n * np.log(2 * np.pi))
        mf[t] = m; Pf[t] = P
    return dict(mf=mf, Pf=Pf, mp=mp, Pp=Pp, innov=innov, nis=nis, ll=ll)


def rts(f, A):
    """Rauch-Tung-Striebel smoother on a filter output. Returns smoothed means, covs, lag-one covs."""
    mf, Pf, mp, Pp = f['mf'], f['Pf'], f['mp'], f['Pp']
    T, k = mf.shape
    ms = mf.copy(); Ps = Pf.copy(); Pc = np.zeros((T, k, k))  # Pc[t] = Cov(x_t, x_{t-1} | all)
    for t in range(T - 2, -1, -1):
        G = Pf[t] @ A.T @ np.linalg.inv(Pp[t + 1])
        ms[t] = mf[t] + G @ (ms[t + 1] - mp[t + 1])
        Ps[t] = Pf[t] + G @ (Ps[t + 1] - Pp[t + 1]) @ G.T
        Pc[t + 1] = Ps[t + 1] @ G.T
    return ms, Ps, Pc


def em(y, k, iters=100, init=None, rng=None, tol=None):
    """EM for (A, Q, C, d, R diag) with x_0 ~ N(0, stationary) approximated by a learned m0,P0."""
    T, n = y.shape
    if init is None:
        init = pca_init(y, k)
    A, Q, C, d, R = [np.array(v, dtype=float).copy() for v in (init['A'], init['Q'], init['C'], init['d'], init['R'])]
    m0 = np.zeros(k); P0 = np.eye(k)
    lls = []
    for it in range(iters):
        f = kalman(y, A, Q, C, d, R, m0=m0, P0=P0)
        lls.append(f['ll'])
        ms, Ps, Pc = rts(f, A)
        Exx = Ps + np.einsum('ti,tj->tij', ms, ms)             # E[x_t x_t']
        Exx1 = Pc[1:] + np.einsum('ti,tj->tij', ms[1:], ms[:-1])  # E[x_t x_{t-1}']
        # observation: regress y on [x, 1]
        Sxx = Exx.sum(0); sx = ms.sum(0)
        M = np.block([[Sxx, sx[:, None]], [sx[None, :], np.array([[T]])]])
        Syx = np.hstack([y.T @ ms, y.sum(0)[:, None]])
        Cd = Syx @ np.linalg.inv(M)
        C, d = Cd[:, :k], Cd[:, k]
        resid = y - ms @ C.T - d
        R = (resid ** 2).sum(0) / T + np.einsum('ij,tjk,ik->i', C, Ps, C) / T
        R = np.maximum(R, 1e-6)
        # dynamics
        S10 = Exx1.sum(0); S00 = Exx[:-1].sum(0); S11 = Exx[1:].sum(0)
        A = S10 @ np.linalg.inv(S00)
        Q = (S11 - A @ S10.T) / (T - 1)
        Q = 0.5 * (Q + Q.T)
        m0 = ms[0]; P0 = Ps[0] + 1e-9 * np.eye(k)
        if tol is not None and it > 2 and abs(lls[-1] - lls[-2]) < tol * abs(lls[-1]):
            break
    return dict(A=A, Q=Q, C=C, d=d, R=R, m0=m0, P0=P0, lls=lls)


def pca_init(y, k):
    """Two-step plain middle: PCA factors, then regress factors on their past."""
    d = y.mean(0)
    yc = y - d
    U, s, Vt = np.linalg.svd(yc, full_matrices=False)
    z = yc @ Vt[:k].T
    sd = z.std(0)
    z = z / sd
    C = Vt[:k].T * sd
    A = np.linalg.lstsq(z[:-1], z[1:], rcond=None)[0].T
    resid = z[1:] - z[:-1] @ A.T
    Q = np.cov(resid.T).reshape(k, k)
    R = np.maximum(((yc - z @ C.T) ** 2).mean(0), 1e-3)
    return dict(A=A, Q=Q, C=C, d=d, R=R, z=z, V=Vt[:k].T)


# ---------------- rivals: one-step-ahead prediction of y_t from y_{<t} -----------------

def ema_predict(y, alpha, start):
    """Per-channel exponential smoother; prediction of y_t is the smoothed value up to t-1."""
    s = start.copy()
    pred = np.zeros_like(y)
    filt = np.zeros_like(y)
    for t in range(len(y)):
        pred[t] = s
        s = (1 - alpha) * s + alpha * y[t]
        filt[t] = s
    return pred, filt


def tune_ema(y_train, alphas):
    """Choose alpha on the training stretch by one-step error (one dial for all channels)."""
    best = None
    for a in alphas:
        p, _ = ema_predict(y_train, a, y_train[0])
        e = ((y_train[20:] - p[20:]) ** 2).mean()
        if best is None or e < best[1]:
            best = (a, e)
    return best[0]


def ar_fit(y, p):
    """Per-channel AR(p) with intercept, least squares."""
    T, n = y.shape
    coefs = []
    for i in range(n):
        X = np.column_stack([y[p - j - 1:T - j - 1, i] for j in range(p)] + [np.ones(T - p)])
        b = np.linalg.lstsq(X, y[p:, i], rcond=None)[0]
        coefs.append(b)
    return np.array(coefs)


def ar_predict(y, coefs, p):
    T, n = y.shape
    pred = np.tile(coefs[:, -1], (T, 1)).astype(float)
    for j in range(p):
        pred[p:] += coefs[:, j] * y[p - j - 1:T - j - 1]
    pred[:p] = y[:p].mean(0)
    return pred


def lagged(y, L):
    T, n = y.shape
    X = np.zeros((T, n * L))
    for j in range(L):
        X[j + 1:, j * n:(j + 1) * n] = y[:T - j - 1]
    return X


def wiener_fit(y, L, lam):
    """Ridge regression of y_t on the last L bins of every channel (a finite-window linear filter)."""
    X = lagged(y, L)[L:]
    Y = y[L:]
    mx, my = X.mean(0), Y.mean(0)
    Xc, Yc = X - mx, Y - my
    if Xc.shape[1] > Xc.shape[0]:  # dual form
        Kd = Xc @ Xc.T
        W = Xc.T @ np.linalg.solve(Kd + lam * np.eye(len(Kd)), Yc)
    else:
        W = np.linalg.solve(Xc.T @ Xc + lam * np.eye(Xc.shape[1]), Xc.T @ Yc)
    return dict(W=W, mx=mx, my=my, L=L)


def wiener_predict(y, m):
    X = lagged(y, m['L'])
    return (X - m['mx']) @ m['W'] + m['my']
