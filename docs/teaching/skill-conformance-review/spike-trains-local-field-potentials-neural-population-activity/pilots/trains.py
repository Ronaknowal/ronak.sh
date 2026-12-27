"""Pilot world for the spike-train lesson: trains with a known rate, and rate estimators.

Everything here is a simulation of ours. Time in seconds inside the code, rates in Hz.
"""
import numpy as np

DT = 0.001                      # 1 ms grid
T0, T1 = -0.5, 1.5              # simulated span (s); trains exist before and after the window
W0, W1 = 0.0, 1.0               # evaluation window (s)
GRID = np.arange(T0, T1, DT) + DT / 2
WIN = (GRID >= W0) & (GRID < W1)


def rate_shape(rng):
    """A trial-locked rate R(t) in Hz on GRID: baseline + a fast bump + a slow bump [choice]."""
    b = rng.uniform(5, 10)
    t0 = rng.uniform(0.15, 0.35); tau1 = rng.uniform(0.02, 0.06); a1 = rng.uniform(30, 60)
    t2 = t0 + rng.uniform(0.3, 0.5); tau2 = rng.uniform(0.05, 0.15); a2 = rng.uniform(10, 25)

    def bump(t, ts, tau, a):
        x = np.clip(t - ts, 0, None) / tau
        return a * x * np.exp(1 - x)
    return b + bump(GRID, t0, tau1, a1) + bump(GRID, t2, tau2, a2)


def sample_trial(rng, R, kind, nu=None, gain_cv=0.3, t_dead=0.002):
    """One trial's spike times (s) whose mean intensity is R (trial-averaged).

    kind: 'poisson' | 'regular' (gamma shape 4) | 'bursty' (gamma shape 0.5) |
          'dead' (Poisson with a dead time) | 'gain' (Poisson, rate x a trial gain)
    Renewal kinds are drawn in operational time Lambda(t) = integral of R, started 30 units
    early so that the train is stationary when the trial begins (no phase locking at t = T0).
    """
    if kind == 'gain':
        k = 1 / gain_cv ** 2
        R = R * rng.gamma(k, 1 / k)
        kind = 'poisson'
    if kind == 'dead':
        # inflate so that the dead-time train keeps mean rate R (exact for slowly changing R)
        Rin = R / np.clip(1 - R * t_dead, 0.05, None)
        lam = np.cumsum(Rin) * DT
        # (pilot 1 drew and discarded one padded stream here; removed after the pilot, so the
        #  pilot's dead-time numbers come from a different random stream than a rerun would)
        m = rng.poisson(lam[-1])
        times = np.sort(np.interp(rng.uniform(0, lam[-1], m), lam, GRID))
        keep = []
        last = -1e9
        for t in times:
            if t - last >= t_dead:
                keep.append(t); last = t
            else:
                pass
        # note: deleting within the dead time from a Poisson stream gives a non-paralysable
        # dead time only if 'last' is the last KEPT spike, as here.
        return np.array(keep)
    shape = {'poisson': 1.0, 'regular': 4.0, 'bursty': 0.5}[kind] if nu is None else nu
    lam = np.cumsum(R) * DT
    L = lam[-1]
    # stationary renewal: start at operational time -30 (pre-trial rate taken as R(T0))
    s = -30.0
    out = []
    while True:
        s += rng.gamma(shape, 1 / shape)
        if s > L:
            break
        if s >= 0:
            out.append(s)
    out = np.array(out)
    return np.interp(out, lam, GRID)


def counts_1ms(trials):
    """trials: list of spike-time arrays -> (n, len(GRID)) counts on the 1 ms grid."""
    n = len(trials)
    C = np.zeros((n, GRID.size))
    for i, t in enumerate(trials):
        idx = np.floor((t - T0) / DT).astype(int)
        idx = idx[(idx >= 0) & (idx < GRID.size)]
        np.add.at(C[i], idx, 1)
    return C


def gauss_kernel(sigma):
    half = int(np.ceil(5 * sigma / DT))
    x = np.arange(-half, half + 1) * DT
    k = np.exp(-0.5 * (x / sigma) ** 2)
    return k / (k.sum() * DT)          # integrates to 1 (per second)


def conv_same(a, k):
    """'same'-size linear convolution along the last axis via FFT."""
    from scipy.signal import fftconvolve
    return fftconvolve(a, k[None, :] if a.ndim == 2 else k, mode='same', axes=-1)


def kernel_scores(C, R, sigmas):
    """For each sigma: ISE (Hz^2, mean over window), Poisson-based cost, cross-trial cost."""
    n = C.shape[0]
    tot = C.sum(0)
    winmask = WIN.astype(float)
    out = []
    for sg in sigmas:
        k = gauss_kernel(sg)
        est = conv_same(tot, k) / n                         # Hz
        ise = np.mean((est[WIN] - R[WIN]) ** 2)
        int_sq = np.sum(est[WIN] ** 2) * DT
        k0 = k[k.size // 2]
        # pair sums with the first spike of the pair inside the window
        allpairs = np.sum(winmask * tot * conv_same(tot, k)) - k0 * np.sum(winmask * tot)
        per = conv_same(C, k)
        within = np.sum(winmask[None, :] * C * per) - k0 * np.sum(winmask[None, :] * C)
        cross = allpairs - within
        poisson_cost = int_sq - 2 * allpairs / n ** 2
        cross_cost = int_sq - 2 * cross / (n * (n - 1))
        out.append((ise, poisson_cost, cross_cost))
    return np.array(out)


def bin_scores(C, R, widths):
    """Same three columns for bar histograms tiling [W0, W1) with width in seconds."""
    n = C.shape[0]
    Cw = C[:, WIN]
    Rw = R[WIN]
    out = []
    for w in widths:
        m = int(round(w / DT))
        nb = Cw.shape[1] // m
        kib = Cw[:, :nb * m].reshape(n, nb, m).sum(2)      # trials x bins
        kb = kib.sum(0)
        est_b = kb / (n * w)
        est = np.repeat(est_b, m)
        ise = np.mean((est - Rw[:nb * m]) ** 2)
        int_sq = np.sum(est_b ** 2) * w
        poisson_cost = int_sq - 2 * np.sum(kb ** 2 - kb) / (n ** 2 * w)
        cross = np.sum(kb ** 2 - np.sum(kib ** 2, 0))     # sum over i != j of k_ib k_jb
        cross_cost = int_sq - 2 * cross / (n * (n - 1) * w)
        out.append((ise, poisson_cost, cross_cost))
    return np.array(out)


def cv_lv(isi):
    isi = np.asarray(isi)
    cv = isi.std() / isi.mean()
    lv = 3 * np.mean(((isi[:-1] - isi[1:]) / (isi[:-1] + isi[1:])) ** 2)
    return cv, lv
