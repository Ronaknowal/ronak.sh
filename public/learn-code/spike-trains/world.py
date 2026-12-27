"""Simulated spike trains with a known rate, and the rate estimators of the lesson
Spike Trains, Local Field Potentials & Neural Population Activity.

Everything here is a simulation. Inside the code time is in seconds and rates in hertz (Hz);
the page prints milliseconds (ms). Trains are simulated from -0.5 s to 1.7 s, so that a kernel
near the edges of the scored window [0, 1.2) s sees spikes on both sides, as in a real recording.
"""
import numpy as np
from scipy.signal import fftconvolve

DT = 0.001                      # 1 ms grid
T0, T1 = -0.5, 1.7              # simulated span (s)
W0, W1 = 0.0, 1.2               # scored window (s)
GRID = np.arange(T0, T1, DT) + DT / 2
WIN = (GRID >= W0) & (GRID < W1)
DURATION = W1 - W0

KINDS = ['poisson', 'dead', 'regular', 'bursty', 'gain']
KIND_NAMES = {'poisson': 'Poisson', 'dead': 'dead time 2 ms', 'regular': 'regular (shape 4)',
              'bursty': 'bursty (shape 0.5)', 'gain': 'gain per trial (CV 0.3)'}
SHAPE = {'poisson': 1.0, 'regular': 4.0, 'bursty': 0.5}
T_DEAD = 0.002                  # s, the 2 ms refractory period of the signalling lesson
GAIN_CV = 0.3


def rate_shape(rng):
    """A rate R(t) in Hz on GRID, locked to the stimulus at 0 s: a baseline, a fast bump and a
    slower second bump. Every number is a choice of this page."""
    b = rng.uniform(5, 10)
    t0 = rng.uniform(0.15, 0.35); tau1 = rng.uniform(0.02, 0.06); a1 = rng.uniform(30, 60)
    t2 = t0 + rng.uniform(0.3, 0.5); tau2 = rng.uniform(0.05, 0.15); a2 = rng.uniform(10, 25)

    def bump(ts, tau, a):
        x = np.clip(GRID - ts, 0, None) / tau
        return a * x * np.exp(1 - x)
    return b + bump(t0, tau1, a1) + bump(t2, tau2, a2)


def sample_trial(rng, R, kind):
    """Spike times (s) of one trial whose average intensity over trials is R.

    Renewal kinds (poisson, regular, bursty) are drawn in operational time Lambda(t), the
    integral of R, with gamma-distributed intervals of mean 1; the train starts 30 units
    before the span so that every trial is already stationary (no locking to the start).
    'dead': a Poisson stream at an inflated rate, then every spike closer than T_DEAD to the
    last kept spike is deleted (exact mean rate for a slowly changing rate).
    'gain': a Poisson train whose rate is multiplied by a gain drawn once per trial
    (gamma, mean 1, coefficient of variation GAIN_CV).
    """
    if kind == 'gain':
        k = 1 / GAIN_CV ** 2
        R = R * rng.gamma(k, 1 / k)
        kind = 'poisson'
    if kind == 'dead':
        lam = np.cumsum(R / np.clip(1 - R * T_DEAD, 0.05, None)) * DT
        times = np.sort(np.interp(rng.uniform(0, lam[-1], rng.poisson(lam[-1])), lam, GRID))
        keep, last = [], -1e9
        for t in times:
            if t - last >= T_DEAD:
                keep.append(t)
                last = t
        return np.array(keep)
    shape = SHAPE[kind]
    lam = np.cumsum(R) * DT
    s, out = -30.0, []
    while True:
        s += rng.gamma(shape, 1 / shape)
        if s > lam[-1]:
            break
        if s >= 0:
            out.append(s)
    return np.interp(np.array(out), lam, GRID)


def counts_1ms(trials):
    """List of spike-time arrays -> (trials, len(GRID)) counts on the 1 ms grid."""
    C = np.zeros((len(trials), GRID.size))
    for i, t in enumerate(trials):
        idx = np.floor((np.asarray(t) - T0) / DT).astype(int)
        np.add.at(C[i], idx[(idx >= 0) & (idx < GRID.size)], 1)
    return C


def gauss_kernel(sigma):
    half = int(np.ceil(5 * sigma / DT))
    x = np.arange(-half, half + 1) * DT
    k = np.exp(-0.5 * (x / sigma) ** 2)
    return k / (k.sum() * DT)          # area 1, in 1/s


def kernel_estimate(C, sigma):
    """Trial-averaged rate (Hz) on GRID with a centred Gaussian kernel of SD sigma (s)."""
    return fftconvolve(C.sum(0), gauss_kernel(sigma), mode='same') / C.shape[0]


def kernel_scores(C, R, sigmas):
    """Rows: (error, Poisson-based cost, cross-trial cost) for each sigma.

    error = integral over the window of (estimate - R)^2, in Hz^2 s.
    Both costs estimate error - integral of R^2. Pair sums run over ORDERED pairs (s', s):
    s' inside the window, s anywhere in the span, s != s'.
      Poisson-based cost = int est^2 - 2 / n^2 * sum over all pairs of K(t_s' - t_s)
      cross-trial cost   = int est^2 - 2 / (n (n - 1)) * sum over pairs from different trials
    """
    n = C.shape[0]
    tot = C.sum(0)
    w = WIN.astype(float)
    out = []
    for sg in sigmas:
        k = gauss_kernel(sg)
        k0 = k[k.size // 2]
        est = fftconvolve(tot, k, mode='same') / n
        err = np.sum((est[WIN] - R[WIN]) ** 2) * DT
        int_sq = np.sum(est[WIN] ** 2) * DT
        allpairs = np.sum(w * tot * fftconvolve(tot, k, mode='same')) - k0 * np.sum(w * tot)
        per = fftconvolve(C, k[None, :], mode='same', axes=1)
        within = np.sum(w[None, :] * C * per) - k0 * np.sum(w[None, :] * C)
        cross = allpairs - within
        out.append((err, int_sq - 2 * allpairs / n ** 2, int_sq - 2 * cross / (n * (n - 1))))
    return np.array(out)


def bin_estimate(C, width):
    """Bar histogram over the window: (bin left edges in s, heights in Hz)."""
    m = int(round(width / DT))
    Cw = C[:, WIN]
    nb = Cw.shape[1] // m
    kb = Cw[:, :nb * m].reshape(C.shape[0], nb, m).sum(2).sum(0)
    return W0 + np.arange(nb) * width, kb / (C.shape[0] * width)


def bin_scores(C, R, widths):
    """Same three columns for bar histograms tiling the window (width divides 1.2 s).

    Poisson-based cost: Shimazaki & Shinomoto's recipe up to a constant,
      int est^2 - 2 sum_b (k_b^2 - k_b) / (n^2 width)
    cross-trial cost:
      int est^2 - 2 sum_b sum_{i != j} k_ib k_jb / (n (n - 1) width)   (ordered trial pairs)
    """
    n = C.shape[0]
    Cw, Rw = C[:, WIN], R[WIN]
    out = []
    for width in widths:
        m = int(round(width / DT))
        nb = Cw.shape[1] // m
        kib = Cw[:, :nb * m].reshape(n, nb, m).sum(2)
        kb = kib.sum(0)
        est = np.repeat(kb / (n * width), m)
        err = np.sum((est - Rw[:nb * m]) ** 2) * DT
        int_sq = np.sum((kb / (n * width)) ** 2) * width
        cross = np.sum(kb ** 2 - np.sum(kib ** 2, 0))
        out.append((err, int_sq - 2 * np.sum(kb ** 2 - kb) / (n ** 2 * width),
                    int_sq - 2 * cross / (n * (n - 1) * width)))
    return np.array(out)


def ss_recipe(C, width):
    """Shimazaki & Shinomoto's Table 1, literally: (2 kbar - v) / (n width)^2."""
    m = int(round(width / DT))
    Cw = C[:, WIN]
    nb = Cw.shape[1] // m
    kb = Cw[:, :nb * m].reshape(C.shape[0], nb, m).sum(2).sum(0)
    return (2 * kb.mean() - kb.var()) / (C.shape[0] * width) ** 2


def isi_stats(trains):
    """CV and LV of the intervals within each train, pooled over trains."""
    isi = [np.diff(t) for t in trains if len(t) > 2]
    a = np.concatenate(isi)
    cv = a.std() / a.mean()
    lv = 3 * np.mean(np.concatenate([((d[:-1] - d[1:]) / (d[:-1] + d[1:])) ** 2 for d in isi]))
    return cv, lv
