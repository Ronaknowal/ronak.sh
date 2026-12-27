"""Pilot E5: spikes of nearby cells in the field band.

20 kHz stand-in, N3's template (same expression as public/learn-code/signalling/stairwell.py,
FS = 20000), 5 near cells of width 0.6 ms with troughs 50-150 uV firing Poisson at R Hz,
plus a 1/f^2 field of 40 uV r.m.s. in 1-300 Hz. Field band: low-pass at 300 Hz (8th-order
Butterworth forward-backward) and kept at 1 kHz. Read: Welch density in 80-200 Hz against R,
and the shape of the excess (flat or peaked). Seeds 1-2. Nothing here is printed on the page.
"""
import sys, time
import numpy as np
from scipy.signal import butter, sosfiltfilt, welch, fftconvolve

sys.stdout.reconfigure(encoding="utf-8")
FS = 20000


def template(width_ms):
    t = np.arange(-0.8e-3, 1.4e-3 - 1e-9, 1.0 / FS)
    w = np.atleast_1d(width_ms)[:, None] * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    y = y / np.abs(y).max(1, keepdims=True)
    return y if np.ndim(width_ms) else y[0]


def field(rng, n):
    f = np.fft.rfftfreq(n, 1 / FS)
    amp = np.where((f >= 1) & (f <= 300), 1 / np.maximum(f, 1), 0.0)
    x = np.fft.irfft((rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * amp, n)
    return 40 * x / x.std()


def main():
    t0 = time.process_time()
    dur = 20.0
    n = int(dur * FS)
    sos = butter(8, 300, fs=FS, output="sos")
    tpl = template(0.6)
    for seed in (1, 2):
        rng = np.random.default_rng(seed)
        fld = field(rng, n)
        amps = rng.uniform(50, 150, 5)
        base = None
        for R in (0, 2, 5, 10, 20, 40):
            sp = np.zeros(n)
            for a in amps:
                hits = rng.random(n) < R / FS
                sp[hits] += a
            x = fld + fftconvolve(sp, tpl, mode="same")
            y = sosfiltfilt(sos, x)[::20]
            f, p = welch(y, fs=1000, nperseg=1000, noverlap=500)
            hg = p[(f >= 80) & (f <= 200)].mean()
            lo = p[(f >= 4) & (f <= 30)].mean()
            if base is None:
                base = (hg, lo, p)
            ex = p - base[2]
            sel = (f >= 60) & (f <= 250)
            shape = ex[sel].std() / ex[sel].mean() if R > 0 else float("nan")
            print("seed %d R %2d Hz: 80-200 Hz %.4f uV2/Hz (x%.1f of R=0)  4-30 Hz x%.3f  excess CV over 60-250 Hz %.2f"
                  % (seed, R, hg, hg / base[0], lo / base[1], shape))
    print("processor s %.1f" % (time.process_time() - t0))


if __name__ == "__main__":
    main()
