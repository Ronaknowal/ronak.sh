"""Linear-Gaussian state-space model: simulate, filter, smooth, fit.

    hidden state   chi_t = A chi_{t-1} + B u_t + w_t,   w_t ~ N(0, Q)
    readings       y_t   = C chi_t + d + v_t,           v_t ~ N(0, R),  R diagonal (a vector)

Shapes: Y is (T, N) readings, chi is (T, n) hidden states, u is (T, p) inputs (optional).
The input u_t acts on the step into bin t; u_0 is not used. Without an input, B and u are None.
A reading given as NaN is missing: the filter skips it (a whole bin of NaN is a gap).
NumPy only. Every function is written out; no filtering library is used.
"""
import numpy as np


# ----------------------------------------------------------------------------- basics

def stationary_cov(A, Q):
    """The hidden state's own spread Sigma: solves Sigma = A Sigma A' + Q (A stable)."""
    n = A.shape[0]
    M = np.eye(n * n) - np.kron(A, A)
    S = np.linalg.solve(M, Q.reshape(-1)).reshape(n, n)
    return 0.5 * (S + S.T)


def _drive(B, u, t):
    if B is None or u is None:
        return 0.0
    return B @ u[t]


def simulate(rng, A, Q, C, d, R, T, B=None, u=None, chi0=None):
    """Draw hidden states and readings for T bins. chi_0 from the stationary spread unless given."""
    n = A.shape[0]
    chi = np.zeros((T, n))
    if chi0 is None:
        chi[0] = rng.multivariate_normal(np.zeros(n), stationary_cov(A, Q))
    else:
        chi[0] = chi0
    Lq = np.linalg.cholesky(Q)
    for t in range(1, T):
        chi[t] = A @ chi[t - 1] + _drive(B, u, t) + Lq @ rng.normal(size=n)
    Y = chi @ C.T + d + rng.normal(size=(T, len(d))) * np.sqrt(R)
    return chi, Y


# ----------------------------------------------------------------------------- filter

def kalman_filter(Y, A, Q, C, d, R, m0=None, P0=None, B=None, u=None):
    """Kalman filter in the Woodbury form (R diagonal): only n x n matrices are inverted.

    Returns a dict with
      mp, Pp : predicted mean and covariance of chi_t from readings before t
      mf, Pf : filtered mean and covariance of chi_t from readings up to t
      e      : the surprise y_t - (C mp_t + d) (NaN where a reading is missing)
      nis    : normalised surprise e' S^-1 e over the readings present (NaN in a gap)
      nobs   : number of readings present in each bin
      ll     : log-likelihood of all readings
    """
    T, N = Y.shape
    n = A.shape[0]
    m = np.zeros(n) if m0 is None else np.array(m0, float)
    P = stationary_cov(A, Q) if P0 is None else np.array(P0, float)
    mp = np.zeros((T, n)); Pp = np.zeros((T, n, n))
    mf = np.zeros((T, n)); Pf = np.zeros((T, n, n))
    e_all = np.full((T, N), np.nan); nis = np.full(T, np.nan); nobs = np.zeros(T, int)
    ll = 0.0
    R = np.asarray(R, float)
    for t in range(T):
        if t > 0:
            m = A @ m + _drive(B, u, t)
            P = A @ P @ A.T + Q
            P = 0.5 * (P + P.T)
        mp[t] = m; Pp[t] = P
        obs = ~np.isnan(Y[t])
        k = int(obs.sum()); nobs[t] = k
        if k > 0:
            Co, Ro = C[obs], R[obs]
            e = Y[t, obs] - (Co @ m + d[obs])
            CtRi = Co.T / Ro                      # n x k
            Pinv = np.linalg.inv(P)
            Minf = Pinv + CtRi @ Co               # information after the reading
            Mi = np.linalg.inv(Minf)              # corrected covariance
            Mi = 0.5 * (Mi + Mi.T)
            g = CtRi @ e
            m = m + Mi @ g                        # = m + K e, with K = Mi C' R^-1
            q = e @ (e / Ro) - g @ Mi @ g         # e' S^-1 e by Woodbury
            logdetS = np.log(Ro).sum() + np.linalg.slogdet(P)[1] + np.linalg.slogdet(Minf)[1]
            ll += -0.5 * (q + logdetS + k * np.log(2 * np.pi))
            P = Mi
            e_all[t, obs] = e; nis[t] = q
        mf[t] = m; Pf[t] = P
    return dict(mp=mp, Pp=Pp, mf=mf, Pf=Pf, e=e_all, nis=nis, nobs=nobs, ll=ll)


def kalman_filter_plain(Y, A, Q, C, d, R, m0=None, P0=None, B=None, u=None):
    """The same filter in the textbook form (N x N surprise covariance S, its Cholesky factor).
    Kept as the check of kalman_filter; slower when N is large."""
    T, N = Y.shape
    n = A.shape[0]
    m = np.zeros(n) if m0 is None else np.array(m0, float)
    P = stationary_cov(A, Q) if P0 is None else np.array(P0, float)
    mf = np.zeros((T, n)); Pf = np.zeros((T, n, n)); ll = 0.0
    R = np.asarray(R, float)
    for t in range(T):
        if t > 0:
            m = A @ m + _drive(B, u, t)
            P = A @ P @ A.T + Q
        obs = ~np.isnan(Y[t])
        if obs.any():
            Co = C[obs]
            e = Y[t, obs] - (Co @ m + d[obs])
            S = Co @ P @ Co.T + np.diag(R[obs])
            L = np.linalg.cholesky(S)
            K = P @ Co.T @ np.linalg.inv(S)
            m = m + K @ e
            P = P - K @ S @ K.T
            z = np.linalg.solve(L, e)
            ll += -0.5 * (z @ z + 2 * np.log(np.diag(L)).sum() + obs.sum() * np.log(2 * np.pi))
        mf[t] = m; Pf[t] = P
    return dict(mf=mf, Pf=Pf, ll=ll)


# ----------------------------------------------------------------------------- smoothers

def rts_smoother(f, A):
    """Rauch-Tung-Striebel smoother on a filter result.
    Returns smoothed means ms, covariances Ps and Pc[t] = Cov(chi_t, chi_{t-1} | all readings)."""
    mf, Pf, mp, Pp = f['mf'], f['Pf'], f['mp'], f['Pp']
    T, n = mf.shape
    ms = mf.copy(); Ps = Pf.copy(); Pc = np.zeros((T, n, n))
    for t in range(T - 2, -1, -1):
        G = Pf[t] @ A.T @ np.linalg.inv(Pp[t + 1])
        ms[t] = mf[t] + G @ (ms[t + 1] - mp[t + 1])
        Ps[t] = Pf[t] + G @ (Ps[t + 1] - Pp[t + 1]) @ G.T
        Pc[t + 1] = Ps[t + 1] @ G.T
    return ms, Ps, Pc


def fixed_lag(f, A, lag):
    """Estimate of chi_t from readings up to t + lag (lag in bins; 0 is the filter)."""
    mf, Pf, mp, Pp = f['mf'], f['Pf'], f['mp'], f['Pp']
    T = len(mf)
    if lag == 0:
        return mf.copy()
    G = [Pf[t] @ A.T @ np.linalg.inv(Pp[t + 1]) for t in range(T - 1)]
    est = np.zeros_like(mf)
    for t in range(T):
        end = min(t + lag, T - 1)
        m = mf[end]
        for s in range(end - 1, t - 1, -1):
            m = mf[s] + G[s] @ (m - mp[s + 1])
        est[t] = m
    return est


# ----------------------------------------------------------------------------- fitting

def two_step_fit(Y, n_states, u=None):
    """The plain fit: principal axes of the readings, then each factor regressed on the last
    (and on the input, if any). Factors are scaled to unit variance."""
    d = Y.mean(0)
    Yc = Y - d
    _, _, Vt = np.linalg.svd(Yc, full_matrices=False)
    V = Vt[:n_states].T
    z = Yc @ V
    sd = z.std(0)
    z = z / sd
    C = V * sd
    X = z[:-1] if u is None else np.hstack([z[:-1], u[1:]])
    W = np.linalg.lstsq(X, z[1:], rcond=None)[0].T
    A = W[:, :n_states]
    B = None if u is None else W[:, n_states:]
    resid = z[1:] - X @ W.T
    Q = np.atleast_2d(np.cov(resid.T)) + 1e-9 * np.eye(n_states)
    R = np.maximum(((Yc - z @ C.T) ** 2).mean(0), 1e-6)
    return dict(A=A, B=B, Q=Q, C=C, d=d, R=R, m0=np.zeros(n_states), P0=np.eye(n_states), axes=V)


def em(Y, n_states, iters=200, init=None, tol=None, u=None, scalar_A=False):
    """EM for (A, B, Q, C, d, R, m0, P0). E-step: RTS smoother. M-step: regressions.
    Y must have no missing readings. scalar_A=True restricts A to a multiple of the identity
    (no input allowed then). Stops after iters rounds, or when the log-likelihood changes by less
    than tol times its size. Returns the parameters and the log-likelihood before each round."""
    if np.isnan(Y).any():
        raise ValueError('em needs complete readings')
    if scalar_A and u is not None:
        raise ValueError('scalar_A is for models without input')
    T, N = Y.shape
    n = n_states
    th = two_step_fit(Y, n, u) if init is None else {k: (None if v is None else np.array(v, float)) for k, v in init.items()}
    A, Q, C, d, R = th['A'], th['Q'], th['C'], th['d'], th['R']
    B = th.get('B') if u is not None else None
    if u is not None and B is None:
        B = np.zeros((n, u.shape[1]))
    m0 = th.get('m0'); P0 = th.get('P0')
    m0 = np.zeros(n) if m0 is None else m0
    P0 = np.eye(n) if P0 is None else P0
    lls = []
    for it in range(iters):
        f = kalman_filter(Y, A, Q, C, d, R, m0=m0, P0=P0, B=B, u=u)
        lls.append(f['ll'])
        if tol is not None and it > 1 and abs(lls[-1] - lls[-2]) < tol * abs(lls[-1]):
            break
        ms, Ps, Pc = rts_smoother(f, A)
        Exx = Ps + np.einsum('ti,tj->tij', ms, ms)
        Ex1 = Pc[1:] + np.einsum('ti,tj->tij', ms[1:], ms[:-1])
        # readings: regress y on [chi, 1]
        Sxx = Exx.sum(0); sx = ms.sum(0)
        M = np.block([[Sxx, sx[:, None]], [sx[None, :], np.array([[float(T)]])]])
        Syx = np.hstack([Y.T @ ms, Y.sum(0)[:, None]])
        Cd = np.linalg.solve(M.T, Syx.T).T
        C, d = Cd[:, :n], Cd[:, n]
        resid = Y - ms @ C.T - d
        R = (resid ** 2).mean(0) + np.einsum('ij,tjk,ik->i', C, Ps, C) / T
        R = np.maximum(R, 1e-9)
        # hidden motion: regress chi_t on [chi_{t-1}, u_t]
        S00 = Exx[:-1].sum(0); S10 = Ex1.sum(0); S11 = Exx[1:].sum(0)
        if u is None:
            if scalar_A:
                a = np.trace(S10) / np.trace(S00)
                A = a * np.eye(n)
                Q = (S11 - A @ S10.T - S10 @ A.T + A @ S00 @ A.T) / (T - 1)
            else:
                A = np.linalg.solve(S00.T, S10.T).T
                Q = (S11 - A @ S10.T) / (T - 1)
        else:
            U = u[1:]
            Szz = np.block([[S00, ms[:-1].T @ U], [U.T @ ms[:-1], U.T @ U]])
            Sxz = np.hstack([S10, ms[1:].T @ U])
            W = np.linalg.solve(Szz.T, Sxz.T).T
            A, B = W[:, :n], W[:, n:]
            Q = (S11 - W @ Sxz.T) / (T - 1)
        Q = 0.5 * (Q + Q.T)
        m0 = ms[0]
        P0 = Ps[0] + 1e-9 * np.eye(n)
    return dict(A=A, B=B, Q=Q, C=C, d=d, R=R, m0=m0, P0=P0, lls=lls)


def eig_summary(A):
    """Fading per bin (modulus) and turn per bin (angle, rad) of each eigenvalue of A,
    sorted by modulus then angle; these do not depend on the hidden coordinates."""
    ev = np.linalg.eigvals(A)
    out = sorted(((float(abs(v)), float(abs(np.angle(v)))) for v in ev), key=lambda p: (-p[0], -p[1]))
    return out


# ----------------------------------------------------------------------------- many equal-length trials

def kalman_filter_trials(Y, A, Q, C, d, R, m0=None, P0=None, B=None, u=None):
    """The same filter over a stack of trials Y (n_trials, T, N) with shared parameters and no missing
    readings. Covariances and gains do not depend on the readings, so they are computed once and shared.
    m0 may be shared (n,) or one per trial (n_trials, n); P0 is shared. u, if given, is (n_trials, T, p).
    Returns mp, mf (n_trials, T, n); Pp, Pf (T, n, n); e (n_trials, T, N); nis (n_trials, T);
    ll_trials (n_trials,) and ll (their sum)."""
    if np.isnan(Y).any():
        raise ValueError('kalman_filter_trials needs complete readings')
    M, T, N = Y.shape
    n = A.shape[0]
    R = np.asarray(R, float)
    m = np.zeros((M, n)) if m0 is None else np.broadcast_to(np.array(m0, float), (M, n)).copy()
    P = stationary_cov(A, Q) if P0 is None else np.array(P0, float)
    mp = np.zeros((M, T, n)); mf = np.zeros((M, T, n))
    Pp = np.zeros((T, n, n)); Pf = np.zeros((T, n, n))
    e_all = np.zeros((M, T, N)); nis = np.zeros((M, T)); llt = np.zeros(M)
    CtRi = C.T / R
    CRC = CtRi @ C
    logdetR = np.log(R).sum()
    for t in range(T):
        if t > 0:
            m = m @ A.T
            if B is not None and u is not None:
                m = m + u[:, t] @ B.T
            P = A @ P @ A.T + Q
            P = 0.5 * (P + P.T)
        mp[:, t] = m; Pp[t] = P
        e = Y[:, t] - (m @ C.T + d)
        Minf = np.linalg.inv(P) + CRC
        Mi = np.linalg.inv(Minf)
        Mi = 0.5 * (Mi + Mi.T)
        g = e @ CtRi.T                                   # (M, n)
        m = m + g @ Mi.T
        q = np.einsum('mi,mi->m', e, e / R) - np.einsum('mi,ij,mj->m', g, Mi, g)
        logdetS = logdetR + np.linalg.slogdet(P)[1] + np.linalg.slogdet(Minf)[1]
        llt += -0.5 * (q + logdetS + N * np.log(2 * np.pi))
        P = Mi
        e_all[:, t] = e; nis[:, t] = q
        mf[:, t] = m; Pf[t] = P
    return dict(mp=mp, Pp=Pp, mf=mf, Pf=Pf, e=e_all, nis=nis, ll_trials=llt, ll=float(llt.sum()))


def rts_smoother_trials(f, A):
    """RTS smoother on kalman_filter_trials' result: gains shared, means per trial.
    Returns ms (n_trials, T, n), Ps (T, n, n), Pc (T, n, n) with Pc[t] = Cov(chi_t, chi_{t-1} | all)."""
    mf, Pf, mp, Pp = f['mf'], f['Pf'], f['mp'], f['Pp']
    M, T, n = mf.shape
    ms = mf.copy(); Ps = Pf.copy(); Pc = np.zeros((T, n, n))
    for t in range(T - 2, -1, -1):
        G = Pf[t] @ A.T @ np.linalg.inv(Pp[t + 1])
        ms[:, t] = mf[:, t] + (ms[:, t + 1] - mp[:, t + 1]) @ G.T
        Ps[t] = Pf[t] + G @ (Ps[t + 1] - Pp[t + 1]) @ G.T
        Pc[t + 1] = Ps[t + 1] @ G.T
    return ms, Ps, Pc


def two_step_fit_trials(Y, n_states, u=None):
    """two_step_fit over trials: axes from every bin, each factor regressed on the last within a trial."""
    M, T, N = Y.shape
    flat = Y.reshape(-1, N)
    d = flat.mean(0)
    _, _, Vt = np.linalg.svd(flat - d, full_matrices=False)
    V = Vt[:n_states].T
    z = (flat - d) @ V
    sd = z.std(0)
    C = V * sd
    z = (z / sd).reshape(M, T, n_states)
    prev = z[:, :-1].reshape(-1, n_states); nxt = z[:, 1:].reshape(-1, n_states)
    X = prev if u is None else np.hstack([prev, u[:, 1:].reshape(-1, u.shape[2])])
    W = np.linalg.lstsq(X, nxt, rcond=None)[0].T
    A = W[:, :n_states]
    B = None if u is None else W[:, n_states:]
    resid = nxt - X @ W.T
    Q = np.atleast_2d(np.cov(resid.T)) + 1e-9 * np.eye(n_states)
    R = np.maximum(((flat - d - z.reshape(-1, n_states) @ C.T) ** 2).mean(0), 1e-6)
    return dict(A=A, B=B, Q=Q, C=C, d=d, R=R, m0=np.zeros(n_states), P0=np.eye(n_states), axes=V)


def em_trials(Y, n_states, iters=200, init=None, tol=None, u=None, scalar_A=False):
    """em over a stack of equal-length trials Y (n_trials, T, N), shared parameters, the same M-step
    with sums pooled over trials. u, if given, is (n_trials, T, p). One shared start (m0, P0):
    m0 is the mean of the trials' smoothed first states, P0 their smoothed covariance plus their spread.
    On a single trial this is em."""
    if np.isnan(Y).any():
        raise ValueError('em_trials needs complete readings')
    if scalar_A and u is not None:
        raise ValueError('scalar_A is for models without input')
    M, T, N = Y.shape
    n = n_states
    th = two_step_fit_trials(Y, n, u) if init is None else {k: (None if v is None else np.array(v, float)) for k, v in init.items()}
    A, Q, C, d, R = th['A'], th['Q'], th['C'], th['d'], th['R']
    B = th.get('B') if u is not None else None
    if u is not None and B is None:
        B = np.zeros((n, u.shape[2]))
    m0 = th.get('m0'); P0 = th.get('P0')
    m0 = np.zeros(n) if m0 is None else m0
    P0 = np.eye(n) if P0 is None else P0
    lls = []
    for it in range(iters):
        f = kalman_filter_trials(Y, A, Q, C, d, R, m0=m0, P0=P0, B=B, u=u)
        lls.append(f['ll'])
        if tol is not None and it > 1 and abs(lls[-1] - lls[-2]) < tol * abs(lls[-1]):
            break
        ms, Ps, Pc = rts_smoother_trials(f, A)
        flat_ms = ms.reshape(-1, n); flat_Y = Y.reshape(-1, N)
        Sxx = M * Ps.sum(0) + flat_ms.T @ flat_ms
        sx = flat_ms.sum(0)
        Mt = np.block([[Sxx, sx[:, None]], [sx[None, :], np.array([[float(M * T)]])]])
        Syx = np.hstack([flat_Y.T @ flat_ms, flat_Y.sum(0)[:, None]])
        Cd = np.linalg.solve(Mt.T, Syx.T).T
        C, d = Cd[:, :n], Cd[:, n]
        resid = flat_Y - flat_ms @ C.T - d
        R = (resid ** 2).mean(0) + np.einsum('ij,tjk,ik->i', C, Ps, C) / T
        R = np.maximum(R, 1e-9)
        prev = ms[:, :-1].reshape(-1, n); nxt = ms[:, 1:].reshape(-1, n)
        S00 = M * Ps[:-1].sum(0) + prev.T @ prev
        S11 = M * Ps[1:].sum(0) + nxt.T @ nxt
        S10 = M * Pc[1:].sum(0) + nxt.T @ prev
        D = M * (T - 1)
        if u is None:
            if scalar_A:
                a = np.trace(S10) / np.trace(S00)
                A = a * np.eye(n)
                Q = (S11 - A @ S10.T - S10 @ A.T + A @ S00 @ A.T) / D
            else:
                A = np.linalg.solve(S00.T, S10.T).T
                Q = (S11 - A @ S10.T) / D
        else:
            U = u[:, 1:].reshape(-1, u.shape[2])
            Szz = np.block([[S00, prev.T @ U], [U.T @ prev, U.T @ U]])
            Sxz = np.hstack([S10, nxt.T @ U])
            W = np.linalg.solve(Szz.T, Sxz.T).T
            A, B = W[:, :n], W[:, n:]
            Q = (S11 - W @ Sxz.T) / D
        Q = 0.5 * (Q + Q.T)
        m0 = ms[:, 0].mean(0)
        dev = ms[:, 0] - m0
        P0 = Ps[0] + dev.T @ dev / M + 1e-9 * np.eye(n)
    return dict(A=A, B=B, Q=Q, C=C, d=d, R=R, m0=m0, P0=P0, lls=lls)
