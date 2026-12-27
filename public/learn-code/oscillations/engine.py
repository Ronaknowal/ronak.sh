"""Noisy E/I sites on the two-population rate model of ratemodel.py.

The rate equations are ratemodel.derivative (the file published with Firing-Rate Models and
Recurrent Network Dynamics, copied unchanged), run with its Neuromatch sigmoid:

    tau_E dR_E/dt = -R_E + F_E(mu_E),  mu_E = mu_ext_E + w_EE R_E - w_EI R_I + noise + links + pulses
    tau_I dR_I/dt = -R_I + F_I(mu_I),  mu_I = mu_ext_I + w_IE R_E - w_II R_I + noise

What this file adds: input noise (an Ornstein-Uhlenbeck process, time constant 2 ms), links
between sites with delays, brief pulses, and a time loop that steps many sites at once with the
same fourth-order Runge-Kutta rule as ratemodel.simulate (noise, links and pulses held fixed within
a step). Rates and drive have no unit; time is in ms.

Numbers: couplings and the curve's gains and thresholds are the Neuromatch tutorial's oscillatory
set (W2D5 Tutorial 3). Time constants tau_E = 2 ms, tau_I = 4 ms are our choice (the tutorial's
1 and 2 on a doubled clock), so that rhythms fall at about 20 to 55 Hz.
"""
import numpy as np
from scipy import signal

import ratemodel as rm

CURVE = rm.sigmoid_curve(1.2, 2.8, 1.0, 4.0)
BASE = dict(w_EE=6.4, w_EI=4.8, w_IE=6.0, w_II=1.2, mu_ext_E=0.8, mu_ext_I=0.0, tau_E=2.0, tau_I=4.0)
TAU_NOISE = 2.0  # ms
FS = 1000.0      # samples kept per second (Hz)


def params(mu_ext_E, tau_I=4.0):
    return dict(BASE, mu_ext_E=mu_ext_E, tau_I=tau_I)


def regime(mu_ext_E, tau_I=4.0):
    """Fixed point, ratemodel's classification and the linear frequency (Hz) and decay rate (1/s)."""
    p = params(mu_ext_E, tau_I)
    pts = rm.fixed_points(p, CURVE, 1.0, 1.0)
    out = []
    for R in pts:
        J = rm.jacobian(R, p, CURVE)
        ev = np.linalg.eigvals(J)
        lam = ev[np.argmax(ev.real)]
        out.append(dict(R_E=float(R[0]), R_I=float(R[1]), kind=rm.classify(J),
                        re_per_s=float(lam.real * 1000.0), f_lin=float(abs(lam.imag) / (2 * np.pi) * 1000.0)))
    return out


def run_sites(mu_ext_E, sigma, seeds, T_ms, dt=0.1, tau_I=None, links=(), pulses=None, burn_ms=500.0):
    """Step N sites at once; returns R_E sampled at FS, shape (n_samples, N), float32.

    mu_ext_E, sigma, tau_I: arrays of length N (one value per site).
    seeds: N seeds, one random stream per site (its E and I noise).
    links: (target, source, weight, delay_ms) tuples: weight * R_E(source, t - delay) enters mu_E(target).
    pulses: dict(sites=[...], times=[...]): at each start time (ms) every listed site gets +3.0 on
            mu_E for 2 ms.
    """
    mu_ext_E = np.asarray(mu_ext_E, float)
    N = mu_ext_E.size
    sigma = np.broadcast_to(np.asarray(sigma, float), (N,))
    tau_I = np.full(N, BASE['tau_I']) if tau_I is None else np.broadcast_to(np.asarray(tau_I, float), (N,))
    p = dict(BASE, mu_ext_E=mu_ext_E.copy(), tau_I=tau_I.copy(), mu_ext_I=np.zeros(N))
    nb, n = int(round(burn_ms / dt)), int(round(T_ms / dt))
    keep = int(round(1000.0 / FS / dt))
    rngs = [np.random.default_rng(int(s)) for s in seeds]
    k = np.exp(-dt / TAU_NOISE)
    amp = sigma * np.sqrt(1 - k * k)
    R = np.full((2, N), 0.25)
    xE, xI = np.zeros(N), np.zeros(N)
    tgt = np.array([l[0] for l in links], int)
    src = np.array([l[1] for l in links], int)
    wgt = np.array([l[2] for l in links], float)
    dst = np.array([int(round(l[3] / dt)) for l in links], int)
    maxd = int(dst.max()) + 1 if len(links) else 1
    hist = np.zeros((maxd, N))
    on = None
    if pulses:
        on = np.zeros(n, dtype=bool)
        width = int(round(2.0 / dt))
        for t0 in pulses['times']:
            i0 = int(round(t0 / dt))
            on[i0:i0 + width] = True
        hit = np.asarray(pulses['sites'], int)
    out = np.empty((n // keep, N), dtype=np.float32)
    block = 2000
    zE = zI = None
    for i in range(nb + n):
        j = i % block
        if j == 0:
            m = min(block, nb + n - i)
            zE = np.stack([g.standard_normal(m) for g in rngs], axis=1)
            zI = np.stack([g.standard_normal(m) for g in rngs], axis=1)
        xE = k * xE + amp * zE[j]
        xI = k * xI + amp * zI[j]
        extra = xE.copy()
        if len(links):
            np.add.at(extra, tgt, wgt * hist[(i - dst) % maxd, src])
        if on is not None and i >= nb and on[i - nb]:
            extra[hit] += 3.0
        p['mu_ext_E'] = mu_ext_E + extra
        p['mu_ext_I'] = xI
        k1 = rm.derivative(R, p, CURVE)
        k2 = rm.derivative(R + dt / 2 * k1, p, CURVE)
        k3 = rm.derivative(R + dt / 2 * k2, p, CURVE)
        k4 = rm.derivative(R + dt * k3, p, CURVE)
        R = R + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        hist[i % maxd] = R[0]
        if i >= nb and (i - nb) % keep == keep - 1:
            out[(i - nb) // keep] = R[0]
    return out


# ----------------------------------------------------------------- measures of one trace

def band_envelope(x, f0, half=10.0):
    b, a = signal.butter(3, [max(f0 - half, 2.0) / (FS / 2), (f0 + half) / (FS / 2)], btype='band')
    y = signal.filtfilt(b, a, x - x.mean())
    return y, np.abs(signal.hilbert(y))


def peak(x):
    f, P = signal.welch(x - x.mean(), fs=FS, nperseg=int(FS))
    sel = (f >= 5) & (f <= 150)
    return float(f[sel][np.argmax(P[sel])]), f, P


def measures(x):
    """Peak (Hz), peak over background, envelope CV, share of time with power above 6 x its median,
    cycles kept (time of the first autocorrelation peak below 1/e, times the peak frequency;
    NaN if it stays above 1/e for the 1 s searched)."""
    x = np.asarray(x, float)
    fpk, f, P = peak(x)
    sel = (f >= 5) & (f <= 150)
    out = sel & ((f < fpk - 15) | (f > fpk + 15))
    ratio = P[sel].max() / np.median(P[out])
    _, env = band_envelope(x, fpk)
    env = env[int(FS * 0.5):-int(FS * 0.5)]
    power = env ** 2
    share6 = float(np.mean(power > 6 * np.median(power)))
    xc = x - x.mean()
    nfft = 1 << int(np.ceil(np.log2(2 * len(xc))))
    X = np.fft.rfft(xc, nfft)
    ac = np.fft.irfft(np.abs(X) ** 2, nfft)[:int(FS)]
    ac = ac / ac[0]
    # the autocorrelation's envelope: its successive positive peaks (one per cycle)
    tops = signal.find_peaks(ac)[0]
    tops = tops[ac[tops] > 0]
    below = tops[ac[tops] < np.exp(-1)]
    t_e = (below[0] / FS) if len(below) else np.nan
    return dict(f_peak=fpk, peak_ratio=float(ratio), env_cv=float(env.std() / env.mean()),
                share6=share6, cycles_kept=float(t_e * fpk))


def ar2_rival(x, seed):
    """The linear resonator: AR(2) fitted to x by least squares, simulated for the same length."""
    x = np.asarray(x, float) - np.mean(x)
    X = np.column_stack([x[1:-1], x[:-2]])
    c, *_ = np.linalg.lstsq(X, x[2:], rcond=None)
    e = x[2:] - X @ c
    z = np.random.default_rng(seed).standard_normal(len(x) + 1000) * e.std()
    s = signal.lfilter([1.0], [1.0, -c[0], -c[1]], z)[1000:]
    radius = float(np.sqrt(max(-c[1], 0.0)))
    return s, dict(a1=float(c[0]), a2=float(c[1]), pole_radius=radius)


def phases(x, f0, half=8.0):
    b, a = signal.butter(3, [(f0 - half) / (FS / 2), (f0 + half) / (FS / 2)], btype='band')
    return np.angle(signal.hilbert(signal.filtfilt(b, a, x - x.mean())))
