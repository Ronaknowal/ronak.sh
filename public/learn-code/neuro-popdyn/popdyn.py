"""The rocking chair on the creaking porch: a hidden two-number state (tilt, rocking speed)
read by 40 floorboard creak counters, and the tools the lesson compares.

Every Kalman filter, smoother and EM call goes through lds.py (copied unchanged from the
State Estimation lesson). This file adds only what that lesson does not teach:
  - the world (free chair, walked chair, deep rocking),
  - static rivals (factor analysis, smoothing, trial averages),
  - residual dynamics: plain regression, the instrument and its strength diagnostic,
  - 2-D jPCA (a reduced form), the switching model, the flow network and its fixed points.
NumPy and SciPy only; one thread.
"""
import numpy as np
import lds

DT = 0.05                       # bin width, s
W0 = 2 * np.pi / 3.0            # the chair's angular frequency, rad/s (period 3.0 s)
TAU_DECAY = 15.0                # amplitude falls by e in 15 s (halves in about 10.4 s)
PUSH_BIN = 10                   # the push lands at 0.5 s
PUSHES = np.array([[0, 0.4], [0, 0.8], [0, -0.4], [0, -0.8]])   # four push conditions


def rot(shrink, turn):
    c, s = np.cos(turn), np.sin(turn)
    return shrink * np.array([[c, -s], [s, c]])


def free_A():
    """The free chair over one bin: a slowly shrinking turn (state = tilt, speed / angular frequency)."""
    return rot(np.exp(-DT / TAU_DECAY), W0 * DT)


WALK_A = 0.85 * np.eye(2)       # the walked chair's own pull back to upright: no turning


def make_boards(rng, n=40, gain=1.2):
    """Each board creaks more for its own mix of tilt and speed: log rate = b_i + c_i . chi."""
    ang = rng.uniform(0, 2 * np.pi, n)
    g = gain * np.exp(0.3 * rng.standard_normal(n))
    C = np.stack([g * np.cos(ang), g * np.sin(ang)], 1)
    b = 0.2 * rng.standard_normal(n)
    return C, b


def mean_path(T):
    """The free chair's noiseless average path for each push condition."""
    A = free_A()
    out = np.zeros((len(PUSHES), T, 2))
    for c in range(len(PUSHES)):
        z = np.zeros(2)
        for t in range(T):
            if t > 0:
                z = A @ z
            if t == PUSH_BIN:
                z = z + PUSHES[c]
            out[c, t] = z
    return out


def simulate_trials(rng, C, b, n_trials, T, sig_w, world='free', jitter=0.2, kick=None):
    """Trials of the free or walked chair. Returns hidden states, rates, counts and conditions.
    world='walked': the sticking chair walked by a hand along the free chair's average path.
    kick: (bin, size) adds an extra push of that size along the speed axis to every other trial of
    each push condition (returned as 'kicked')."""
    nc = len(PUSHES)
    cond = np.arange(n_trials) % nc
    rng.shuffle(cond)
    kmask = None
    if kick is not None:
        # every other trial of each push condition gets the kick
        kmask = np.zeros(n_trials)
        for c in range(nc):
            kmask[np.flatnonzero(cond == c)[::2]] = 1.0
    if world == 'free':
        A = free_A(); hand = None
    else:
        A = WALK_A
        mp = mean_path(T)
        hand = np.zeros_like(mp)
        hand[:, 1:] = mp[:, 1:] - mp[:, :-1] @ A.T
    z = np.zeros((n_trials, T, 2))
    zt = 0.02 * rng.standard_normal((n_trials, 2))
    for t in range(T):
        if t > 0:
            zt = zt @ A.T + sig_w * rng.standard_normal((n_trials, 2))
            if hand is not None:
                zt = zt + hand[cond, t]
        if t == PUSH_BIN and hand is None:
            amp = 1 + jitter * rng.standard_normal(n_trials)
            zt = zt + amp[:, None] * PUSHES[cond]
        if kick is not None and t == kick[0]:
            zt = zt + kmask[:, None] * np.array([0.0, kick[1]])
        z[:, t] = zt
    rate = np.exp(b + z @ C.T)
    K = rng.poisson(rate)
    return dict(z=z, rate=rate, K=K, cond=cond, kicked=kmask)


def tr(K):
    return np.sqrt(K + 0.375)


_GRID = np.linspace(0, 60, 24001)


def _table():
    """E[sqrt(K + 3/8)] on the grid: sum over K = 0..119 of the Poisson probability times sqrt(K + 3/8)."""
    from scipy.special import gammaln
    k = np.arange(0, 120)
    lg, sq = gammaln(k + 1), np.sqrt(k + 0.375)
    out = np.zeros_like(_GRID)
    for a in range(0, len(_GRID), 2000):
        r = np.maximum(_GRID[a:a + 2000], 1e-9)
        out[a:a + 2000] = (np.exp(k[None, :] * np.log(r[:, None]) - r[:, None] - lg[None, :]) * sq[None, :]).sum(1)
    return out


_TAB = _table()


def exp_sqrt(rate):
    """E[sqrt(K + 3/8)] for K ~ Poisson(rate): table on a 0.0025 grid, linear interpolation."""
    return np.interp(np.clip(rate, 0, 60), _GRID, _TAB)


# ----------------------------------------------------------------------- static rivals

class FA:
    """Factor analysis by EM: readings = m + L f + private noise (one variance per channel)."""
    def __init__(self, d):
        self.d = d

    def fit(self, X, iters=200):
        self.m = X.mean(0); Xc = X - self.m
        S = Xc.T @ Xc / len(X)
        U, s, _ = np.linalg.svd(S)
        L = U[:, :self.d] * np.sqrt(s[:self.d])
        Psi = np.maximum(np.diag(S) - (L ** 2).sum(1), 1e-3)
        for _ in range(iters):
            Pi = 1 / Psi
            G = np.linalg.inv(np.eye(self.d) + (L.T * Pi) @ L)
            Bm = G @ (L.T * Pi)
            Ezz = G + Bm @ S @ Bm.T
            L = S @ Bm.T @ np.linalg.inv(Ezz)
            Psi = np.maximum(np.diag(S - L @ Bm @ S), 1e-4)
        self.L, self.Psi = L, Psi
        return self

    def latents(self, X, mask=None):
        L, Psi, m = self.L, self.Psi, self.m
        if mask is not None:
            L, Psi, m, X = L[mask], Psi[mask], m[mask], X[..., mask]
        Pi = 1 / Psi
        G = np.linalg.inv(np.eye(self.d) + (L.T * Pi) @ L)
        return (X - m) @ (G @ (L.T * Pi)).T


def smooth(Y, width, causal=False):
    """Gaussian kernel of SD `width` bins along time (axis 1), or a causal exponential of that time constant."""
    if width <= 0:
        return np.array(Y, dtype=float)
    T = Y.shape[1]
    out = np.zeros_like(Y, dtype=float); norm = np.zeros(T)
    if causal:
        for j, w in enumerate(np.exp(-np.arange(0, int(6 * width) + 1) / width)):
            out[:, j:] += w * Y[:, :T - j]; norm[j:] += w
        return out / norm[None, :, None]
    h = int(np.ceil(4 * width))
    for j in range(-h, h + 1):
        w = np.exp(-0.5 * (j / width) ** 2)
        if j >= 0:
            out[:, j:] += w * Y[:, :T - j]; norm[j:] += w
        else:
            out[:, :j] += w * Y[:, -j:]; norm[:j] += w
    return out / norm[None, :, None]


def trial_average(Y, cond, nc=4):
    return np.stack([Y[cond == c].mean(0) for c in range(nc)])


# ----------------------------------------------------------------------- residual dynamics

def averaged_plane(Y, cond, width=2):
    """First two principal axes of the smoothed condition averages (the plane they move in)."""
    avg = smooth(trial_average(Y, cond), width)
    N = Y.shape[2]
    mu = avg.reshape(-1, N).mean(0)
    _, _, Vt = np.linalg.svd(avg.reshape(-1, N) - mu, full_matrices=False)
    return mu, Vt[:2].T, avg


def rotation_score(Zb):
    """2-D jPCA, a reduced form: share of the change of the averaged path explained by a
    skew-symmetric map (dz = c * (-z2, z1)), beside the share of the best general linear map."""
    z = Zb[:, :-1].reshape(-1, 2); dz = (Zb[:, 1:] - Zb[:, :-1]).reshape(-1, 2)
    q = np.stack([-z[:, 1], z[:, 0]], 1)
    c = (q * dz).sum() / (q * q).sum()
    Mg = np.linalg.lstsq(z, dz, rcond=None)[0]
    tot = (dz ** 2).sum()
    return float(1 - ((dz - c * q) ** 2).sum() / tot), float(1 - ((dz - z @ Mg) ** 2).sum() / tot)


def residual_pairs(Yt, k):
    """From observed residuals (trials x T x 2): stacked (y_{t+1}, y_t, y_{t-k}) over trials and times."""
    T = Yt.shape[1]
    a = Yt[:, k + 1:].reshape(-1, 2)
    b = Yt[:, k:T - 1].reshape(-1, 2)
    c = Yt[:, :T - k - 1].reshape(-1, 2)
    return a, b, c


def step_plain(Yt):
    a, b, _ = residual_pairs(Yt, 1)
    return np.linalg.lstsq(b, a, rcond=None)[0].T


def step_instrument(Yt, k):
    """A = Cov(y_{t+1}, y_{t-k}) Cov(y_t, y_{t-k})^-1 (k >= 1), pooled over trials and times."""
    a, b, c = residual_pairs(Yt, k)
    return (a.T @ c) @ np.linalg.inv(b.T @ c)


def instrument_strength(Yt, cond, k, rng, n_boot=200):
    """Smallest singular value of the pooled Cov(y_t, y_{t-k}) divided by its bootstrap SD
    (trials resampled with replacement within each condition)."""
    def smin(Y_):
        _, b, c = residual_pairs(Y_, k)
        return np.linalg.svd(b.T @ c / len(b), compute_uv=False)[-1]
    s0 = smin(Yt)
    idx_by_c = [np.flatnonzero(cond == c) for c in np.unique(cond)]
    boots = []
    for _ in range(n_boot):
        idx = np.concatenate([rng.choice(ix, len(ix)) for ix in idx_by_c])
        boots.append(smin(Yt[idx]))
    return float(s0 / np.std(boots))


def eig_list(A):
    return [[round(m, 6), round(a, 6)] for m, a in lds.eig_summary(A)]


# ----------------------------------------------------------------------- switching and flow

def fit_switching(L, K=2, stay=0.98, iters=15):
    """Switching linear model on latent paths L (trials x T x 2): K affine steps, regimes found by
    hard EM with a sticky Viterbi pass over each trial (cost of leaving = -log of the leave share)."""
    ntr, T, _ = L.shape
    x0 = L[:, :-1].reshape(-1, 2); x1 = L[:, 1:].reshape(-1, 2)
    X0 = np.c_[x0, np.ones(len(x0))]
    lab = (np.arange(ntr * (T - 1)) // 7 % K).reshape(ntr, T - 1)
    lt = -np.log(np.full((K, K), (1 - stay) / (K - 1)) + np.eye(K) * (stay - (1 - stay) / (K - 1)))
    for _ in range(iters):
        Ws, s2 = [], []
        for k in range(K):
            m = lab.ravel() == k
            if m.sum() < 10:
                m = np.ones(len(m), bool)
            Wk = np.linalg.lstsq(X0[m], x1[m], rcond=None)[0]
            Ws.append(Wk); s2.append(((X0[m] @ Wk - x1[m]) ** 2).mean() + 1e-8)
        cost = np.stack([((X0 @ Ws[k] - x1) ** 2).sum(1) / (2 * s2[k]) + np.log(s2[k]) for k in range(K)], 1).reshape(ntr, T - 1, K)
        D = cost[:, 0].copy(); bp = np.zeros((ntr, T - 1, K), int)
        for t in range(1, T - 1):
            tot = D[:, :, None] + lt[None]
            bp[:, t] = tot.argmin(1); D = tot.min(1) + cost[:, t]
        lab = np.zeros((ntr, T - 1), int); lab[:, -1] = D.argmin(1)
        for t in range(T - 2, 0, -1):
            lab[:, t - 1] = bp[np.arange(ntr), t, lab[:, t]]
    return dict(W=Ws, s2=s2, lt=lt, labels=lab)


def switching_regime_now(model, L):
    """Most likely current regime of each trial from its past only (forward pass)."""
    Ws, s2, lt = model['W'], model['s2'], model['lt']
    a = L[:, :-1].reshape(-1, 2); bnext = L[:, 1:].reshape(-1, 2); n, Tn = L.shape[0], L.shape[1] - 1
    Xa = np.c_[a, np.ones(len(a))]
    cost = np.stack([((Xa @ Ws[k] - bnext) ** 2).sum(1) / (2 * s2[k]) + np.log(s2[k]) for k in range(len(Ws))], 1).reshape(n, Tn, len(Ws))
    D = cost[:, 0].copy()
    for t in range(1, Tn):
        D = (D[:, :, None] + lt[None]).min(1) + cost[:, t]
    return D.argmin(1)


def fit_flow(x0, x1, H=32, steps=3000, lr=3e-3, decay=0.0, seed=0):
    """Flow network: x_{t+1} = x_t + W2 tanh(W1 x_t + b1) + b2, fitted by Adam on squared step error."""
    r = np.random.default_rng(seed)
    p = [r.standard_normal((2, H)) * 0.5, np.zeros(H), r.standard_normal((H, 2)) * 0.05, np.zeros(2)]
    m = [np.zeros_like(q) for q in p]; v = [np.zeros_like(q) for q in p]
    dx = x1 - x0
    for s in range(1, steps + 1):
        idx = r.choice(len(x0), min(2048, len(x0)))
        a = x0[idx]; y = dx[idx]
        hdn = np.tanh(a @ p[0] + p[1]); out = hdn @ p[2] + p[3]
        g = 2 * (out - y) / len(a)
        gh = g @ p[2].T * (1 - hdn ** 2)
        grads = [a.T @ gh + decay * p[0], gh.sum(0), hdn.T @ g + decay * p[2], g.sum(0)]
        for i, gr in enumerate(grads):
            m[i] = 0.9 * m[i] + 0.1 * gr; v[i] = 0.999 * v[i] + 0.001 * gr ** 2
            p[i] -= lr * (m[i] / (1 - 0.9 ** s)) / (np.sqrt(v[i] / (1 - 0.999 ** s)) + 1e-8)
    return p


def flow_step(p, x):
    return x + np.tanh(x @ p[0] + p[1]) @ p[2] + p[3]


def flow_jacobian(p, x):
    s = 1 - np.tanh(x @ p[0] + p[1]) ** 2
    return np.eye(2) + ((p[0] * s) @ p[2]).T


def fixed_points(p, starts):
    """Minimise the speed objective 0.5 |F(x) - x|^2 from each start; keep points below 1e-10."""
    from scipy.optimize import minimize
    found = []
    for s0 in starts:
        r_ = minimize(lambda z: 0.5 * ((flow_step(p, z[None])[0] - z) ** 2).sum(), s0, method='BFGS',
                      options=dict(gtol=1e-12))
        if r_.fun < 1e-10 and not any(np.linalg.norm(r_.x - f) < 1e-3 for f in found):
            found.append(r_.x)
    return found


# ----------------------------------------------------------------------- deep rocking

GAM_COAST, GAM_FEET = 2 / TAU_DECAY, -0.25    # damping (1/s) when coasting / when the feet push
LOW, HIGH = 0.6, 1.1                          # feet start below LOW, stop above HIGH (tilt units)
SUB = 10                                      # integration steps per bin


def simulate_deep(rng, n, T, sig=0.02):
    """Deep rocking: the rock slows as it deepens (sin term) and the sitter's feet push (negative
    damping) from below LOW until above HIGH. Returns states (tilt, speed / angular frequency) and
    whether the feet were pushing."""
    th = rng.uniform(-1.0, 1.0, n); om = rng.uniform(-1.5, 1.5, n)
    feet = rng.random(n) < 0.5
    Z = np.zeros((n, T, 2)); P = np.zeros((n, T), bool)
    h = DT / SUB
    for t in range(T):
        for _ in range(SUB):
            g = np.where(feet, GAM_FEET, GAM_COAST)
            dom = -W0 ** 2 * np.sin(th) - g * om
            th = th + h * om; om = om + h * dom
        om = om + sig * W0 * rng.standard_normal(n)
        amp = np.sqrt(th ** 2 + (om / W0) ** 2)
        feet = np.where(amp < LOW, True, np.where(amp > HIGH, False, feet))
        Z[:, t, 0] = th; Z[:, t, 1] = om / W0; P[:, t] = feet
    return Z, P


def run_deep_forward(z, feet, H):
    """The limit: the true rule, no noise, from a true state; returns H future states."""
    th = z[:, 0].copy(); om = z[:, 1] * W0; feet = feet.copy(); h = DT / SUB; out = []
    for _ in range(H):
        for _ in range(SUB):
            g = np.where(feet, GAM_FEET, GAM_COAST); dom = -W0 ** 2 * np.sin(th) - g * om
            th = th + h * om; om = om + h * dom
        amp = np.sqrt(th ** 2 + (om / W0) ** 2)
        feet = np.where(amp < LOW, True, np.where(amp > HIGH, False, feet))
        out.append(np.stack([th, om / W0], 1))
    return np.stack(out, 1)
