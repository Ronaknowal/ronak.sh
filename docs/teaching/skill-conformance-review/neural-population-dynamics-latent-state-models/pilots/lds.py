"""Small numpy tools for the population-dynamics pilots: the swing world,
a Gaussian linear dynamical system fitted by EM (Kalman filter and RTS
smoother, batched over trials of equal length), factor analysis, and
scores. Pilot code only (stage 1)."""
import numpy as np
from scipy.stats import poisson

DT = 0.05          # bin width, s  [choice]
W0 = 2 * np.pi / 3.0   # swing angular frequency, rad/s (period 3.0 s) [choice]
TAU_DECAY = 15.0   # amplitude decay time of the free swing, s [choice]


def rot(rho, ang):
    c, s = np.cos(ang), np.sin(ang)
    return rho * np.array([[c, -s], [s, c]])


def swing_A():
    """Free swing over one bin: a damped rotation (z = angle, velocity/w0)."""
    return rot(np.exp(-DT / TAU_DECAY), W0 * DT)


def make_obs(rng, n, gain=1.2, base=0.0):
    ang = rng.uniform(0, 2 * np.pi, n)
    g = gain * np.exp(0.3 * rng.standard_normal(n))
    C = np.stack([g * np.cos(ang), g * np.sin(ang)], 1)
    b = base + 0.2 * rng.standard_normal(n)
    return C, b


def simulate(rng, A, C, b, n_trials, T, push_bin, pushes, sig_w, inputs=None,
             jitter=0.2):
    """Latent z (trials, T, 2); rates and Poisson counts (trials, T, n).
    pushes: list of condition push vectors (added to z at push_bin).
    inputs: optional (n_cond, T, 2) input added every bin (dragged swing)."""
    ncond = len(pushes)
    cond = np.arange(n_trials) % ncond
    rng.shuffle(cond)
    z = np.zeros((n_trials, T, 2))
    zt = 0.02 * rng.standard_normal((n_trials, 2))
    for t in range(T):
        if t > 0:
            zt = zt @ A.T + sig_w * rng.standard_normal((n_trials, 2))
            if inputs is not None:
                zt = zt + inputs[cond, t]
        if t == push_bin and inputs is None:
            amp = 1 + jitter * rng.standard_normal(n_trials)
            zt = zt + amp[:, None] * np.asarray(pushes)[cond]
        z[:, t] = zt
    rate = np.exp(b + z @ C.T)
    K = rng.poisson(rate)
    return dict(z=z, rate=rate, K=K, cond=cond)


_GRID = np.linspace(0, 60, 24001)


def _make_table():
    k = np.arange(0, 120)
    out = np.zeros_like(_GRID)
    for a in range(0, len(_GRID), 2000):
        r = np.maximum(_GRID[a:a + 2000], 1e-9)
        out[a:a + 2000] = (poisson.pmf(k[None, :], r[:, None]) * np.sqrt(k + 0.375)[None, :]).sum(1)
    return out


_TAB = _make_table()


def exp_sqrt(rate):
    """E[sqrt(K + 3/8)] for K ~ Poisson(rate): table on a 0.0025 grid, linear
    interpolation (rates above 60 are clipped; none occur in these worlds)."""
    return np.interp(np.clip(rate, 0, 60), _GRID, _TAB)


def tr(K):
    return np.sqrt(K + 0.375)


# ---------------- Gaussian LDS by EM (batched, equal-length trials) ----------
class LDS:
    def __init__(self, d):
        self.d = d

    def init_from(self, Y):
        # Y: (trials, T, n) transformed counts
        n = Y.shape[2]
        X = Y.reshape(-1, n)
        self.m = X.mean(0)
        Xc = X - self.m
        U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
        d = self.d
        self.C = Vt[:d].T * (S[:d] / np.sqrt(len(X)))
        Z = Xc @ np.linalg.pinv(self.C).T
        Zr = Z.reshape(Y.shape[0], Y.shape[1], d)
        a, bb = Zr[:, 1:].reshape(-1, d), Zr[:, :-1].reshape(-1, d)
        self.A = np.linalg.lstsq(bb, a, rcond=None)[0].T
        res = a - bb @ self.A.T
        self.Q = np.cov(res.T) + 1e-4 * np.eye(d)
        self.R = np.maximum(((Xc - Z @ self.C.T) ** 2).mean(0), 1e-3)
        self.mu0 = Zr[:, 0].mean(0)
        self.V0 = np.cov(Zr[:, 0].T) + 1e-3 * np.eye(d)
        return self

    def filter(self, Y, mask=None):
        """mask: boolean (n,) of observed channels (held-in). Returns filtered
        means (trials,T,d), covariances (T,d,d), predicted means/covs."""
        A, C, Q, R, m = self.A, self.C, self.Q, self.R, self.m
        if mask is not None:
            C, R, m, Y = C[mask], R[mask], m[mask], Y[:, :, mask]
        ntr, T, n = Y.shape
        d = self.d
        xf = np.zeros((ntr, T, d)); Pf = np.zeros((T, d, d))
        xp = np.zeros((ntr, T, d)); Pp = np.zeros((T, d, d))
        Ri = 1.0 / R
        for t in range(T):
            if t == 0:
                xpt = np.repeat(self.mu0[None], ntr, 0); Ppt = self.V0
            else:
                xpt = xf[:, t - 1] @ A.T; Ppt = A @ Pf[t - 1] @ A.T + Q
            xp[:, t] = xpt; Pp[t] = Ppt
            # information form update (n may exceed d)
            CtRi = C.T * Ri
            Pinv = np.linalg.inv(Ppt) + CtRi @ C
            P = np.linalg.inv(Pinv)
            P = 0.5 * (P + P.T)
            inn = Y[:, t] - m - xpt @ C.T
            xf[:, t] = xpt + (inn @ CtRi.T) @ P.T
            Pf[t] = P
        return xf, Pf, xp, Pp

    def smooth(self, Y, mask=None):
        xf, Pf, xp, Pp = self.filter(Y, mask)
        ntr, T, d = xf.shape
        xs = xf.copy(); Ps = Pf.copy(); Pc = np.zeros((T - 1, d, d))
        for t in range(T - 2, -1, -1):
            J = Pf[t] @ self.A.T @ np.linalg.inv(Pp[t + 1])
            xs[:, t] = xf[:, t] + (xs[:, t + 1] - xp[:, t + 1]) @ J.T
            Ps[t] = Pf[t] + J @ (Ps[t + 1] - Pp[t + 1]) @ J.T
            Pc[t] = Ps[t + 1] @ J.T      # Cov(x_{t+1}, x_t)
        return xs, Ps, Pc

    def em(self, Y, iters=60):
        ntr, T, n = Y.shape
        d = self.d
        for it in range(iters):
            xs, Ps, Pc = self.smooth(Y)
            # E[x x'] sums
            Exx = np.einsum('rti,rtj->ij', xs, xs) + ntr * Ps.sum(0)
            Exx_prev = np.einsum('rti,rtj->ij', xs[:, :-1], xs[:, :-1]) + ntr * Ps[:-1].sum(0)
            Exx_next = np.einsum('rti,rtj->ij', xs[:, 1:], xs[:, 1:]) + ntr * Ps[1:].sum(0)
            Ex1x0 = np.einsum('rti,rtj->ij', xs[:, 1:], xs[:, :-1]) + ntr * Pc.sum(0)
            # observation: y = m + C x + e  (fit m and C jointly)
            X1 = np.concatenate([xs, np.ones((ntr, T, 1))], 2).reshape(-1, d + 1)
            Yf = Y.reshape(-1, n)
            S = np.zeros((d + 1, d + 1)); S[:d, :d] = Exx
            S[:d, d] = S[d, :d] = xs.reshape(-1, d).sum(0); S[d, d] = ntr * T
            YX = Yf.T @ X1
            W = YX @ np.linalg.inv(S)
            self.C, self.m = W[:, :d], W[:, d]
            self.R = np.maximum(((Yf ** 2).sum(0) - (W * YX).sum(1)) / (ntr * T), 1e-4)
            self.A = Ex1x0 @ np.linalg.inv(Exx_prev)
            self.Q = (Exx_next - self.A @ Ex1x0.T) / (ntr * (T - 1))
            self.Q = 0.5 * (self.Q + self.Q.T) + 1e-8 * np.eye(d)
            self.mu0 = xs[:, 0].mean(0)
            dv = xs[:, 0] - self.mu0
            self.V0 = Ps[0] + dv.T @ dv / ntr + 1e-6 * np.eye(d)
        return self

    def predict_obs(self, X):
        return self.m + X @ self.C.T


# ---------------- factor analysis (EM) ---------------------------------------
class FA:
    def __init__(self, d):
        self.d = d

    def fit(self, X, iters=200):
        n = X.shape[1]
        self.m = X.mean(0); Xc = X - self.m
        S = Xc.T @ Xc / len(X)
        U, s, Vt = np.linalg.svd(S)
        L = U[:, :self.d] * np.sqrt(s[:self.d])
        Psi = np.maximum(np.diag(S) - (L ** 2).sum(1), 1e-3)
        for _ in range(iters):
            Pi = 1 / Psi
            G = np.linalg.inv(np.eye(self.d) + (L.T * Pi) @ L)
            B = G @ (L.T * Pi)            # E[z|x] = B (x-m)
            Ezz = G + B @ S @ B.T
            L = S @ B.T @ np.linalg.inv(Ezz)
            Psi = np.maximum(np.diag(S - L @ B @ S), 1e-4)
        self.L, self.Psi = L, Psi
        return self

    def latents(self, X, mask=None):
        L, Psi, m = self.L, self.Psi, self.m
        if mask is not None:
            L, Psi, m, X = L[mask], Psi[mask], m[mask], X[..., mask]
        Pi = 1 / Psi
        G = np.linalg.inv(np.eye(self.d) + (L.T * Pi) @ L)
        return (X - m) @ (G @ (L.T * Pi)).T


def gauss_smooth(Y, width_bins, causal=False):
    """Smooth along axis 1 (time) with a Gaussian (or causal exponential) kernel."""
    if width_bins <= 0:
        return Y.copy()
    T = Y.shape[1]
    if causal:
        k = np.exp(-np.arange(0, int(6 * width_bins) + 1) / width_bins)
        out = np.zeros_like(Y)
        norm = np.zeros(T)
        for j, w in enumerate(k):
            out[:, j:] += w * Y[:, :T - j]
            norm[j:] += w
        return out / norm[None, :, None]
    h = int(np.ceil(4 * width_bins))
    k = np.exp(-0.5 * (np.arange(-h, h + 1) / width_bins) ** 2)
    out = np.zeros_like(Y); norm = np.zeros(T)
    for j, w in zip(range(-h, h + 1), k):
        if j >= 0:
            out[:, j:] += w * Y[:, :T - j]; norm[j:] += w
        else:
            out[:, :j] += w * Y[:, -j:]; norm[:j] += w
    return out / norm[None, :, None]
