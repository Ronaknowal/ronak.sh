"""Pilot 1 (N8): what folding costs in the spike band, and what a rate does to a spike's peak.
Analog proxy at 240 kHz. All waveform and level numbers are [choice]; nothing here is a measurement.
"""
import sys, time
import numpy as np
from scipy import signal

sys.stdout.reconfigure(encoding="utf-8")
FA = 240_000          # proxy "continuous" rate, Hz
DUR = 10.0            # s
rng = np.random.default_rng(int(sys.argv[1]) if len(sys.argv) > 1 else 1)
t0 = time.process_time()

def template(sig_ms, fa=FA):
    """Invented extracellular spike: trough (Gaussian, width sig) then a slower positive lobe."""
    t = np.arange(-1.0e-3, 2.0e-3, 1 / fa)
    s = sig_ms * 1e-3
    w = -np.exp(-0.5 * (t / s) ** 2) + 0.3 * np.exp(-0.5 * ((t - 3.5 * s) / (2.5 * s)) ** 2)
    return t, w / np.max(np.abs(w))

n = int(DUR * FA)

def hash_trace(level_uV):
    """Hash: many far cells (broad and narrow), Poisson, scaled afterwards to a level in 300-5000 Hz."""
    x = np.zeros(n)
    for sig in (0.12, 0.06):
        _, w = template(sig)
        rate = 3000.0  # total far-spike rate per kind, Hz [choice]
        k = rng.poisson(rate * DUR)
        idx = rng.integers(0, n - len(w), k)
        amp = rng.exponential(1.0, k)
        imp = np.zeros(n); np.add.at(imp, idx, amp)
        x += signal.fftconvolve(imp, w)[:n]
    sos = signal.butter(4, [300, 5000], "bandpass", fs=FA, output="sos")
    lvl = np.std(signal.sosfiltfilt(sos, x))
    return x * level_uV / lvl

def amp_noise(rms_uV, bw):
    """Amplifier noise: white, then 3rd-order low-pass at bw [choice]; rms set over the amplifier's band."""
    x = rng.standard_normal(n)
    sos = signal.butter(3, bw, "low", fs=FA, output="sos")
    x = signal.sosfilt(sos, x)
    return x * rms_uV / np.std(x)

def band_power(x, fs, f1, f2):
    f, p = signal.welch(x, fs=fs, nperseg=int(fs * 0.05))
    m = (f >= f1) & (f <= f2)
    return np.sqrt(np.trapezoid(p[m], f[m]))

AMP_BW = 20_000
hsh = hash_trace(10.0)
amp = amp_noise(2.4, AMP_BW)
print(f"setup: hash 10.0 uV rms in 300-5000 Hz [choice]; amplifier 2.4 uV rms, white to {AMP_BW} Hz, 3rd order [choice]")

rates = [7_500, 10_000, 15_000, 20_000, 30_000]
print("\nfloor in 300-3000 Hz (uV rms), proxy = the 'continuous' value")
for name, x in (("tissue (hash+amp)", hsh + amp), ("saline (amp only)", amp), ("hash only", hsh)):
    ref = band_power(x, FA, 300, 3000)
    row = [f"{name:18s} cont {ref:6.3f}"]
    for fs in rates:
        k = FA // fs
        raw = x[::k]
        fc = 0.4 * fs
        sos = signal.butter(4, fc, "low", fs=FA, output="sos")
        filt = signal.sosfilt(sos, x)[::k]
        row.append(f"{fs//1000:>3}k none {band_power(raw, fs, 300, 3000):6.3f} aaf {band_power(filt, fs, 300, 3000):6.3f}")
    print(" | ".join(row))

# Peak and timing error of one isolated spike vs rate, by sampling phase
print("\npeak of a sampled spike (share of the continuous trough), worst and mean over phase; timing error (us)")
for sig in (0.12, 0.06):
    tt, w = template(sig)
    for fs in rates:
        k = FA // fs
        for aaf in (False, True):
            ww = signal.sosfilt(signal.butter(4, 0.4 * fs, "low", fs=FA, output="sos"), np.r_[np.zeros(2000), w, np.zeros(2000)]) if aaf else np.r_[np.zeros(2000), w, np.zeros(2000)]
            cont_peak = ww.min(); cont_t = np.argmin(ww)
            pk = []; tj = []; pki = []; tji = []
            for ph in range(k):
                s = ww[ph::k]; i = np.argmin(s)
                pk.append(s[i] / cont_peak); tj.append(abs((ph + i * k) - cont_t) / FA * 1e6)
                # band-limited interpolation x8 on 64 samples around the trough
                lo = max(i - 32, 0); seg = s[lo:lo + 64]
                up = signal.resample(seg, len(seg) * k)
                j = np.argmin(up)
                pki.append(up[j] / cont_peak); tji.append(abs((ph + lo * k + j) - cont_t) / FA * 1e6)
            print(f"  sigma {sig} ms fs {fs//1000:>2}k aaf {str(aaf):5s} peak worst {min(pk):.3f} mean {np.mean(pk):.3f}  "
                  f"t worst {max(tj):5.1f}  | interp peak worst {min(pki):.3f} t worst {max(tji):5.1f}")
print(f"\nprocess time {time.process_time() - t0:.1f} s")
