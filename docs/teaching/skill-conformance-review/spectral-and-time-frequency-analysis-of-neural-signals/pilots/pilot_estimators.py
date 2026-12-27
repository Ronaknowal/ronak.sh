"""Pilot E1: one record, many estimators, against an exactly known spectrum.

Truth: an AR(1) background (a Lorentzian, steep above its knee) plus two AR(2) resonances
at 18 and 22 Hz. fs = 1000 Hz, records of T = 4 s. Every estimator returns a one-sided
density in units^2/Hz on its own grid; it is compared with the exact density there.
Seeds 1-3 only (pilot). Nothing here is printed on the page.
"""
import sys, time
import numpy as np
from scipy.signal import lfilter, welch
from scipy.signal.windows import dpss, hann

sys.stdout.reconfigure(encoding="utf-8")
FS = 1000
A1 = 0.97                      # background AR(1)
STEEP = len(sys.argv) > 1 and sys.argv[1] == "steep"  # double pole: falls as 1/f^4 above the knee
RES = [(18.0, 0.996, 0.35), (22.0, 0.996, 0.35)]  # centre Hz, pole radius, gain


def ar2(f0, rad):
    th = 2 * np.pi * f0 / FS
    return np.array([1, -2 * rad * np.cos(th), rad ** 2])


def simulate(rng, n):
    burn = 4000
    x = lfilter([1], np.convolve([1, -A1], [1, -A1]) if STEEP else [1, -A1], rng.standard_normal(n + burn))
    for f0, rad, g in RES:
        x += g * lfilter([1], ar2(f0, rad), rng.standard_normal(n + burn))
    return x[burn:]


def true_psd(f):
    z = np.exp(-2j * np.pi * f / FS)
    p = 1 / np.abs(1 - A1 * z) ** (4 if STEEP else 2)
    for f0, rad, g in RES:
        a = ar2(f0, rad)
        p = p + g ** 2 / np.abs(a[0] + a[1] * z + a[2] * z ** 2) ** 2
    return 2 * p / FS          # one-sided density for unit-variance innovations


def onesided(X, w, n):
    p = np.abs(X) ** 2 / (FS * np.sum(w ** 2))
    p[1:-1] *= 2
    return p


def periodogram(x, w):
    return np.fft.rfftfreq(len(x), 1 / FS), onesided(np.fft.rfft(x * w), w, len(x))


def multitaper(x, nw):
    n = len(x)
    k = int(2 * nw - 1)
    tapers = dpss(n, nw, k, sym=False)
    S = np.mean([onesided(np.fft.rfft(x * t), t, n) for t in tapers], axis=0)
    return np.fft.rfftfreq(n, 1 / FS), S


def smoothed(x, m):
    f, p = periodogram(x, hann(len(x), sym=False))
    ker = np.ones(2 * m + 1) / (2 * m + 1)
    return f, np.convolve(p, ker, mode="same")


def welch_est(x, seg_s):
    nper = int(seg_s * FS)
    return welch(x, fs=FS, window="hann", nperseg=nper, noverlap=nper // 2, detrend=False)


def score(f, p):
    sel = (f >= 2) & (f <= 100)
    err = 10 * np.log10(p[sel] / true_psd(f[sel]))
    s60 = (f >= 50) & (f <= 70)
    e60 = 10 * np.log10(p[s60] / true_psd(f[s60]))
    # two peaks seen as two: max near 18 and near 22, a dip between at least 1 dB below the lower
    a = p[(f >= 17) & (f <= 19)].max(); b = p[(f >= 21) & (f <= 23)].max(); d = p[(f >= 19.5) & (f <= 20.5)].min()
    two = 10 * np.log10(min(a, b) / d) >= 1.0
    return np.mean(err ** 2), np.mean(err), np.std(e60), two


ARMS = {
    "periodogram rect": lambda x: periodogram(x, np.ones(len(x))),
    "periodogram hann": lambda x: periodogram(x, hann(len(x), sym=False)),
    "welch 0.5 s": lambda x: welch_est(x, 0.5),
    "welch 1 s": lambda x: welch_est(x, 1.0),
    "welch 2 s": lambda x: welch_est(x, 2.0),
    "multitaper NW 2": lambda x: multitaper(x, 2),
    "multitaper NW 3": lambda x: multitaper(x, 3),
    "multitaper NW 4": lambda x: multitaper(x, 4),
    "multitaper NW 8": lambda x: multitaper(x, 8),
    "smoothed hann m 2": lambda x: smoothed(x, 2),
    "smoothed hann m 4": lambda x: smoothed(x, 4),
    "smoothed hann m 8": lambda x: smoothed(x, 8),
}


def main():
    t0 = time.process_time()
    T = 4.0
    for seed in ((1, 2, 3) if not STEEP else (1,)):
        rng = np.random.default_rng(seed)
        recs = [simulate(rng, int(T * FS)) for _ in range(100)]
        longrecs = [simulate(rng, int(16 * FS)) for _ in range(30)]
        print("seed", seed)
        for name, fn in ARMS.items():
            s = np.array([score(*fn(x)) for x in recs])
            print("  %-20s mse dB2 %6.2f  bias dB %+5.2f  sd@50-70 dB %5.2f  two-peaks %.2f" % (name, s[:, 0].mean(), s[:, 1].mean(), s[:, 2].mean(), s[:, 3].mean()))
        for name in ("periodogram hann",):
            s = np.array([score(*ARMS[name](x)) for x in longrecs])
            print("  %-20s mse dB2 %6.2f  bias dB %+5.2f  sd@50-70 dB %5.2f  two-peaks %.2f  (16 s records)" % (name, s[:, 0].mean(), s[:, 1].mean(), s[:, 2].mean(), s[:, 3].mean()))
    print("processor s %.1f" % (time.process_time() - t0))


if __name__ == "__main__":
    main()
