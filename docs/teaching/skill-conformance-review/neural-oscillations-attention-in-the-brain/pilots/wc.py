"""Wilson-Cowan E/I rate model with Ornstein-Uhlenbeck input noise (pilot library).

Equations and default numbers follow the Neuromatch Academy tutorial
(W2D5 Tutorial 3): tau_E dr_E/dt = -r_E + F(wEE r_E - wEI r_I + I_E),
tau_I dr_I/dt = -r_I + F(wIE r_E - wII r_I + I_I), F(x) = 1/(1+exp(-a(x-theta))) - 1/(1+exp(a theta)).
Oscillatory set there: wEE 6.4, wEI 4.8, wIE 6.0, wII 1.2, I_E 0.8 (tau_E 1, tau_I 2).
Here time is rescaled by `scale` (tau_E = scale ms) so that the rhythm sits in the gamma range.
"""
import numpy as np
from scipy import signal


def F(x, a, theta):
    return 1.0 / (1.0 + np.exp(-a * (x - theta))) - 1.0 / (1.0 + np.exp(a * theta))


def pars(**kw):
    p = dict(tau_E=1.0, a_E=1.2, theta_E=2.8, tau_I=2.0, a_I=1.0, theta_I=4.0,
             wEE=6.4, wEI=4.8, wIE=6.0, wII=1.2, I_E=0.8, I_I=0.0,
             scale=4.0, sig=0.1, tau_ou=1.0, dt=0.05)
    p.update(kw)
    return p


def simulate(p, T_ms, seed, burn_ms=500.0, drive_E=None):
    """Return time (ms) and r_E, r_I after a burn-in. dt in ms of real time.
    drive_E: optional array (same length as the kept trace) added to I_E."""
    rng = np.random.default_rng(seed)
    s = p["scale"]
    tE, tI, tou = p["tau_E"] * s, p["tau_I"] * s, p["tau_ou"] * s
    dt = p["dt"]
    nb = int(burn_ms / dt)
    n = int(T_ms / dt)
    rE, rI = 0.25, 0.25
    xE = xI = 0.0
    outE = np.empty(n)
    outI = np.empty(n)
    k = np.exp(-dt / tou)
    amp = p["sig"] * np.sqrt(1 - k * k)
    zE = rng.standard_normal(nb + n)
    zI = rng.standard_normal(nb + n)
    for i in range(nb + n):
        xE = k * xE + amp * zE[i]
        xI = k * xI + amp * zI[i]
        dE = 0.0
        if drive_E is not None and i >= nb:
            dE = drive_E[i - nb]
        inE = p["wEE"] * rE - p["wEI"] * rI + p["I_E"] + xE + dE
        inI = p["wIE"] * rE - p["wII"] * rI + p["I_I"] + xI
        rE += dt / tE * (-rE + F(inE, p["a_E"], p["theta_E"]))
        rI += dt / tI * (-rI + F(inI, p["a_I"], p["theta_I"]))
        if i >= nb:
            outE[i - nb] = rE
            outI[i - nb] = rI
    t = np.arange(n) * dt
    return t, outE, outI


def jacobian_eigs(p):
    """Fixed point by root finding on the noiseless system and its eigenvalues (per ms)."""
    from scipy.optimize import fsolve
    s = p["scale"]
    tE, tI = p["tau_E"] * s, p["tau_I"] * s

    def f(r):
        rE, rI = r
        return [(-rE + F(p["wEE"] * rE - p["wEI"] * rI + p["I_E"], p["a_E"], p["theta_E"])) / tE,
                (-rI + F(p["wIE"] * rE - p["wII"] * rI + p["I_I"], p["a_I"], p["theta_I"])) / tI]
    best = None
    for g in [(0.1, 0.1), (0.3, 0.3), (0.5, 0.5), (0.8, 0.6)]:
        r, info, ier, _ = fsolve(f, g, full_output=True)
        if ier == 1:
            best = r
            break
    h = 1e-6
    J = np.zeros((2, 2))
    for j in range(2):
        e = np.zeros(2)
        e[j] = h
        J[:, j] = (np.array(f(best + e)) - np.array(f(best - e))) / (2 * h)
    return best, np.linalg.eigvals(J)


def downsample(x, dt_ms, fs=1000.0):
    step = int(round(1.0 / (fs / 1000.0) / dt_ms))
    return x[::step]


def measures(x, fs, band=None):
    """Spectral peak, quality, envelope CV and burst durations of a trace x sampled at fs (Hz)."""
    x = x - x.mean()
    f, P = signal.welch(x, fs=fs, nperseg=int(fs))  # 1 s windows, 1 Hz bins
    sel = (f >= 5) & (f <= 150)
    fpk = f[sel][np.argmax(P[sel])]
    if band is None:
        band = (max(fpk - 10, 2), fpk + 10)
    b, a = signal.butter(3, [band[0] / (fs / 2), band[1] / (fs / 2)], btype="band")
    y = signal.filtfilt(b, a, x)
    env = np.abs(signal.hilbert(y))
    env = env[int(fs * 0.5):-int(fs * 0.5)]
    cv = env.std() / env.mean()
    thr = np.percentile(env, 75)
    above = env > thr
    edges = np.diff(above.astype(int))
    starts = np.where(edges == 1)[0]
    ends = np.where(edges == -1)[0]
    if len(ends) and len(starts) and ends[0] < starts[0]:
        ends = ends[1:]
    m = min(len(starts), len(ends))
    dur = (ends[:m] - starts[:m]) / fs * 1000.0
    # half-power width of the peak
    Pm = P[sel].max()
    fs_sel = f[sel]
    hp = fs_sel[P[sel] >= Pm / 2]
    width = hp.max() - hp.min() + (f[1] - f[0])
    # peak over the background just outside the band (median of 1-s bins)
    out = (f >= 5) & (f <= 150) & ((f < band[0] - 5) | (f > band[1] + 5))
    ratio = Pm / np.median(P[out])
    return dict(fpk=float(fpk), width=float(width), Q=float(fpk / width), env_cv=float(cv),
                burst_med_ms=float(np.median(dur)) if m else float("nan"),
                burst_cycles=float(np.median(dur) * fpk / 1000.0) if m else float("nan"),
                peak_ratio=float(ratio))


def ar2_fit_sim(x, n, seed):
    """Fit AR(2) by least squares to x (mean removed) and simulate n samples (the linear damped resonator)."""
    x = x - x.mean()
    X = np.column_stack([x[1:-1], x[:-2]])
    y = x[2:]
    c, *_ = np.linalg.lstsq(X, y, rcond=None)
    e = y - X @ c
    rng = np.random.default_rng(seed)
    z = rng.standard_normal(n + 1000) * e.std()
    s = np.zeros(n + 1000)
    for i in range(2, n + 1000):
        s[i] = c[0] * s[i - 1] + c[1] * s[i - 2] + z[i]
    return s[1000:], c
