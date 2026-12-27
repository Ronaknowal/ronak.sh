"""Shared parts of the programs of Spectral and Time-Frequency Analysis of Neural Signals.

EVERYTHING HERE IS A SIMULATION. No recording is used anywhere.
Markers: [source] a number read in a document; [choice] a number picked here; [ours] our arithmetic.

  density(), periodogram(), welch_density(), multitaper(), smoothed()   one-sided densities in units^2/Hz
  morlet_power()                                                     wavelet power over time
  ar_world(), true_density()                                         the estimator world of E1
  burst_session()                                                    bursts, the Gaussian rhythm and the steady rhythm of E2
  aperiodic_session(), readings()                                    the background world of E3
  test_copy()                                                        the spike shape equals the published one
"""
import inspect
import os
import sys

import numpy as np
from scipy.signal import fftconvolve, lfilter, welch
from scipy.signal.windows import dpss, hann

HERE = os.path.dirname(os.path.abspath(__file__))
EULER = 0.5772156649015329


# ------------------------------------------------------------------ densities
def onesided(X, w, fs):
    """|X|^2 / (fs * sum w^2), doubled except at 0 Hz and (for even length) at half the rate."""
    p = np.abs(X) ** 2 / (fs * np.sum(w ** 2))
    if len(w) % 2 == 0:
        p[1:-1] *= 2
    else:
        p[1:] *= 2
    return p


def periodogram(x, fs, window="hann", pad=1):
    n = len(x)
    w = np.ones(n) if window == "rect" else hann(n, sym=False)
    X = np.fft.rfft(x * w, pad * n)
    p = np.abs(X) ** 2 / (fs * np.sum(w ** 2))
    p[1:-1] *= 2
    return np.fft.rfftfreq(pad * n, 1 / fs), p


def welch_density(x, fs, seg_s):
    nper = int(round(seg_s * fs))
    return welch(x, fs=fs, window="hann", nperseg=nper, noverlap=nper // 2, detrend=False)


def tapers(n, nw, low_bias=False):
    """DPSS tapers (periodic form), 2NW - 1 of them; with low_bias only those concentrated >= .99."""
    k = int(round(2 * nw - 1))
    v, ratios = dpss(n, nw, k, sym=False, return_ratios=True)
    if low_bias:
        keep = ratios >= 0.99
        v, ratios = v[keep], ratios[keep]
    return v, ratios


def multitaper(x, fs, nw, low_bias=False, cache={}):
    n = len(x)
    key = (n, nw, low_bias)
    if key not in cache:
        cache[key] = tapers(n, nw, low_bias)[0]
    v = cache[key]
    X = np.fft.rfft(x[None, :] * v, axis=1)
    p = np.abs(X) ** 2 / fs          # each taper has unit energy
    p[:, 1:-1] *= 2
    return np.fft.rfftfreq(n, 1 / fs), p.mean(0)


def smoothed(x, fs, m):
    f, p = periodogram(x, fs, "hann")
    ker = np.ones(2 * m + 1) / (2 * m + 1)
    return f, np.convolve(p, ker, mode="same")


# ------------------------------------------------------------------ wavelets
def morlet_bank(n, fs, freqs, ncyc=7.0):
    """FFTs of unit-energy complex Morlet wavelets, sigma = ncyc / (2 pi f) (as in MNE's morlet)."""
    nfft = 1 << int(np.ceil(np.log2(n + int(10 * ncyc / (2 * np.pi * min(freqs)) * fs) + 2)))
    bank = []
    for f in freqs:
        sig = ncyc / (2 * np.pi * f)
        t = np.arange(-5 * sig, 5 * sig + 0.5 / fs, 1 / fs)
        w = np.exp(-t ** 2 / (2 * sig ** 2)) * np.exp(2j * np.pi * f * t)
        w /= np.sqrt(np.sum(np.abs(w) ** 2))
        W = np.fft.fft(w, nfft)
        bank.append((W, len(t)))
    return nfft, bank


def morlet_power(x, fs, freqs, ncyc=7.0, bank=None):
    n = len(x)
    nfft, bk = bank if bank is not None else morlet_bank(n, fs, freqs, ncyc)
    Xf = np.fft.fft(x, nfft)
    out = np.empty((len(bk), n))
    for i, (W, lw) in enumerate(bk):
        y = np.fft.ifft(Xf * W)
        s = (lw - 1) // 2
        out[i] = np.abs(y[s:s + n]) ** 2
    return out


# ------------------------------------------------------------------ E1: the estimator world
A1 = 0.97                                              # background pole [choice]
RES = [(18.0, 0.996, 0.35), (22.0, 0.996, 0.35)]       # resonance centre Hz, pole radius, gain [choice]
FS_E1 = 1000


def ar2(f0, rad, fs=FS_E1):
    th = 2 * np.pi * f0 / fs
    return np.array([1, -2 * rad * np.cos(th), rad ** 2])


def ar_world(rng, n, steep=False):
    burn = 4000
    den = np.convolve([1, -A1], [1, -A1]) if steep else [1, -A1]
    x = lfilter([1], den, rng.standard_normal(n + burn))
    for f0, rad, g in RES:
        x += g * lfilter([1], ar2(f0, rad), rng.standard_normal(n + burn))
    return x[burn:]


def true_density(f, steep=False, fs=FS_E1):
    z = np.exp(-2j * np.pi * f / fs)
    p = 1 / np.abs(1 - A1 * z) ** (4 if steep else 2)
    for f0, rad, g in RES:
        a = ar2(f0, rad, fs)
        p = p + g ** 2 / np.abs(a[0] + a[1] * z + a[2] * z ** 2) ** 2
    return 2 * p / fs


# ------------------------------------------------------------------ E2: bursts, Gaussian rhythm, steady rhythm
FS_E2 = 1000
F0 = 20.0                       # rhythm centre [choice]
TAU_B = 150.0                   # burst full width at half maximum, ms [choice, inside Shin et al.'s 145-167 ms]
GEN_S, KEEP = 3.0, (1000, 2000) # 3 s made, the middle second kept
BETA = np.arange(15, 30)        # 15-29 Hz, 1 Hz steps (Shin et al.'s band)
NCYC = 7.0                      # wavelet cycles (Shin et al.'s figure 1 caption)


def burst_kernel(tau_ms=TAU_B, fs=FS_E2):
    sig = tau_ms / 1000 / (2 * np.sqrt(2 * np.log(2)))
    t = np.arange(-4 * sig, 4 * sig + 0.5 / fs, 1 / fs)
    return np.exp(-t ** 2 / (2 * sig ** 2)) * np.cos(2 * np.pi * F0 * t)


def pink(rng, n, chi=2.0, fs=FS_E2):
    f = np.fft.rfftfreq(n, 1 / fs)
    amp = np.zeros_like(f)
    amp[1:] = f[1:] ** (-chi / 2)
    return np.fft.irfft((rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * amp, n)


def _band_energy(x, fs=FS_E2):
    f = np.fft.rfftfreq(len(x), 1 / fs)
    sel = (f >= 15) & (f <= 29)
    return np.sum(np.abs(np.fft.rfft(x))[sel] ** 2)


def scales(fs=FS_E2):
    """Expected 15-29 Hz energy of one 3 s trial of each unscaled part (exact, from the spectra)."""
    n = int(GEN_S * fs)
    f = np.fft.rfftfreq(n, 1 / fs)
    sel = (f >= 15) & (f <= 29)
    # background: E|X_k|^2 = 2 * amp_k^2 * n / 2 ... computed by expectation of the generator
    amp2 = np.zeros_like(f)
    amp2[1:] = f[1:] ** -2.0
    # irfft of z (complex, E|z|^2 = 2 amp^2) has rfft equal to z: E|X|^2 = 2 amp^2
    bg = np.sum(2 * amp2[sel])
    kern = burst_kernel()
    K = np.fft.rfft(kern, n)
    gauss = n * np.sum(np.abs(K[sel]) ** 2)       # unit-variance white drive per sample
    return bg, gauss


BG_E, GA_E = scales()


def steady_energy(fs=FS_E2):
    n = int(GEN_S * fs)
    t = np.arange(n) / fs
    return np.mean([_band_energy(np.cos(2 * np.pi * F0 * t + ph)) for ph in np.linspace(0, 2 * np.pi, 8, endpoint=False)])


ST_E = steady_energy()


def burst_trial(rng, kind, rate, ratio, fs=FS_E2):
    """One 3 s trial: rhythm with unit expected 15-29 Hz energy times ratio, plus background with unit energy."""
    n = int(GEN_S * fs)
    if kind == "gauss":
        drive = rng.standard_normal(n) * np.sqrt(rate / fs)
        rhythm = fftconvolve(drive, burst_kernel(), mode="same") / np.sqrt(GA_E * rate / fs)
    elif kind == "bursts":
        drive = np.zeros(n)
        hits = rng.random(n) < rate / fs
        drive[hits] = rng.choice([-1.0, 1.0], hits.sum())
        rhythm = fftconvolve(drive, burst_kernel(), mode="same") / np.sqrt(GA_E * rate / fs)
    elif kind == "steady":
        t = np.arange(n) / fs
        rhythm = np.cos(2 * np.pi * F0 * t + rng.uniform(0, 2 * np.pi)) / np.sqrt(ST_E)
    else:
        raise ValueError(kind)
    return np.sqrt(ratio) * rhythm + pink(rng, n) / np.sqrt(BG_E)


def session_measures(trials, bank, fs=FS_E2):
    """The five readings of one session (trials: n_tr x 3000)."""
    P = np.array([morlet_power(x, fs, BETA, NCYC, bank)[:, KEEP[0]:KEEP[1]] for x in trials])
    med = np.median(P, axis=(0, 2))
    i20 = int(np.where(BETA == 20)[0][0])
    p20 = P[:, i20, :]
    share = float(np.mean(p20 > 6 * med[i20]))
    ratio = float(np.mean(p20) / med[i20])
    ev = 0
    for tr in P:
        Z = tr / med[:, None]
        core = Z[1:-1, 1:-1]
        m = core > 6
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                if di or dj:
                    m &= core >= Z[1 + di:Z.shape[0] - 1 + di, 1 + dj:Z.shape[1] - 1 + dj]
        ev += int(m.sum())
    seg = trials[:, KEEP[0]:KEEP[1]] * hann(KEEP[1] - KEEP[0], sym=False)
    spec = np.mean(np.abs(np.fft.rfft(seg, 8 * seg.shape[1], axis=1)) ** 2, axis=0)
    f = np.fft.rfftfreq(8 * seg.shape[1], 1 / fs)
    sel = (f >= 10) & (f <= 30)
    s, fs_ = spec[sel], f[sel]
    k = int(np.argmax(s))
    half = s[k] / 2
    lo = k
    while lo > 0 and s[lo] > half:
        lo -= 1
    hi = k
    while hi < len(s) - 1 and s[hi] > half:
        hi += 1
    fwhm = float(fs_[hi] - fs_[lo])
    return dict(band=float(P.mean()), fwhm=fwhm, events=ev / len(trials), share=share, ratio=ratio)


def surrogate(x, rng):
    """Same amplitude spectrum, phases drawn afresh: a Gaussian rhythm with this trial's spectrum."""
    X = np.fft.rfft(x)
    ph = rng.uniform(0, 2 * np.pi, X.size)
    ph[0] = 0
    if len(x) % 2 == 0:
        ph[-1] = 0
    return np.fft.irfft(np.abs(X) * np.exp(1j * ph), len(x))


# ------------------------------------------------------------------ E3: rhythm or background
FS_E3, DUR_E3 = 500, 60.0
BANDS = {"theta 4-8": (4, 8), "alpha 8-12": (8, 12), "beta 13-30": (13, 30), "gamma 30-45": (30, 45)}
FLANKS = ((5, 7), (13, 15))     # [choice], fixed beforehand
FIT = (2, 45)
EXCLUDE = (6, 14)


def aperiodic_target(f, chi, off_db, h, sd=1.2, pivot=20.0):
    ap = np.zeros_like(f)
    ap[1:] = (f[1:] / pivot) ** (-chi)
    return ap * 10 ** (off_db / 10) * 10 ** (h * np.exp(-(f - 10) ** 2 / (2 * sd ** 2)))


def aperiodic_session(rng, chi, off_db, h, sd=1.2):
    n = int(DUR_E3 * FS_E3)
    f = np.fft.rfftfreq(n, 1 / FS_E3)
    z = (rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * np.sqrt(aperiodic_target(f, chi, off_db, h, sd))
    return np.fft.irfft(z, n)


def readings(f, p):
    """Band power, relative band power, the flank rule and the fitted line, all in dB."""
    out = {}
    tot = p[(f >= 1) & (f <= 45)].mean()
    for k, (a, b) in BANDS.items():
        bp = p[(f >= a) & (f <= b)].mean()
        out["band " + k] = 10 * np.log10(bp)
        out["relative " + k] = 10 * np.log10(bp / tot)
    ff, lp = f[1:], np.log10(p[1:])
    lf = np.log10(ff)
    fl = ((ff >= FLANKS[0][0]) & (ff <= FLANKS[0][1])) | ((ff >= FLANKS[1][0]) & (ff <= FLANKS[1][1]))
    c = np.polyfit(lf[fl], lp[fl], 1)
    al = (ff >= 8) & (ff <= 12)
    out["flank alpha"] = 10 * float(np.mean(lp[al] - np.polyval(c, lf[al])))
    fit = (ff >= FIT[0]) & (ff <= FIT[1]) & ~((ff >= EXCLUDE[0]) & (ff <= EXCLUDE[1]))
    c2 = np.polyfit(lf[fit], lp[fit], 1)
    out["fit alpha"] = 10 * float(np.max(lp[al] - np.polyval(c2, lf[al])))
    out["fit exponent"] = float(-c2[0])
    return out


def e3_density(x):
    return welch(x, fs=FS_E3, window="hann", nperseg=2 * FS_E3, noverlap=FS_E3, detrend=False)


# ------------------------------------------------------------------ the copied spike shape
def test_copy():
    """spikeshape.template must equal the published function, in text and in output."""
    sys.path.insert(0, HERE)
    import spikeshape
    src = open(os.path.join(HERE, "..", "signalling", "stairwell.py"), encoding="utf-8").read()
    i = src.index("def template(width_ms):")
    j = src.index("\n\n\nLT = ")
    same_text = inspect.getsource(spikeshape.template).rstrip("\n") == src[i:j].rstrip("\n")
    ns = {"np": np, "FS": 20000}
    exec(src[i:j], ns)
    same_out = all(np.array_equal(ns["template"](w), spikeshape.template(w)) for w in (0.35, 0.6, 0.9))
    return bool(same_text and same_out)


def trough_to_peak(width_ms):
    """Trough-to-peak (ms) of the shape on a 1 us grid (the published expression evaluated finely)."""
    t = np.arange(-0.8e-3, 1.4e-3, 1e-6)
    w = width_ms * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    i = int(np.argmin(y))
    return float((np.argmax(y[i:]) ) * 1e-3)
