"""Pilot 3 (N8): a fixed budget of bits per second spent on rate or on bits; interpolation before the threshold;
how much the folding result leans on what the hash is made of. Levels are [choice]."""
import sys, time
import numpy as np
from scipy import signal
import psutil

sys.stdout.reconfigure(encoding="utf-8")
FA = 240_000; DUR = 8.0
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 2
rng = np.random.default_rng(seed)
n = int(DUR * FA)

def template(sig_ms):
    t = np.arange(-1.0e-3, 2.0e-3, 1 / FA); s = sig_ms * 1e-3
    w = -np.exp(-0.5 * (t / s) ** 2) + 0.3 * np.exp(-0.5 * ((t - 3.5 * s) / (2.5 * s)) ** 2)
    return (w / np.max(np.abs(w))).astype(np.float32), int(1.0e-3 * FA)

def conv_add(x, idx, amps, w):
    imp = np.zeros(n, np.float32); np.add.at(imp, idx, amps)
    x += signal.oaconvolve(imp, w)[:n]

def hash_trace(level, widths):
    x = np.zeros(n, np.float32)
    for sig in widths:
        w, _ = template(sig); k = rng.poisson(6000.0 / len(widths) * DUR)
        conv_add(x, rng.integers(0, n - len(w), k), rng.exponential(1.0, k).astype(np.float32), w)
    sos = signal.butter(4, [300, 5000], "bandpass", fs=FA, output="sos")
    return x * np.float32(level / np.std(signal.sosfiltfilt(sos, x)))

def amp_noise(rms):
    x = signal.sosfilt(signal.butter(3, 20_000, "low", fs=FA, output="sos"), rng.standard_normal(n)).astype(np.float32)
    return x * np.float32(rms / np.std(x))

def band(xx, fs, f1, f2):
    ff, p = signal.welch(xx, fs=fs, nperseg=int(fs * 0.05)); m = (ff >= f1) & (ff <= f2)
    return np.sqrt(np.trapezoid(p[m], ff[m]))

print("folding cost in 300-3000 Hz at 10 kHz, by what the hash is made of (uV rms): aaf / none / rise")
amp = amp_noise(2.4)
for widths in ((0.12,), (0.06, 0.12), (0.04, 0.06)):
    h = hash_trace(10.0, widths) + amp
    a = band(signal.sosfilt(signal.butter(4, 4000, "low", fs=FA, output="sos"), h)[::24], 10_000, 300, 3000)
    b = band(h[::24], 10_000, 300, 3000)
    print(f"  far-cell widths {widths}: {a:6.3f} / {b:6.3f} / {100*(b/a-1):+5.1f} %")
del h

# near cells: 24 cells, widths 0.04-0.15 ms, amplitudes 40-120 uV, 8 Hz
x = hash_trace(10.0, (0.06, 0.12)) + amp
cells = []
for c in range(24):
    sig = rng.uniform(0.04, 0.15); A = rng.uniform(40, 120)
    w, i0 = template(sig)
    tt = np.cumsum(rng.exponential(1 / 8.0, 200) + 0.003); tt = tt[tt < DUR - 0.01]
    idx = (tt * FA).astype(int)
    conv_add(x, idx, np.full(len(idx), A, np.float32), w)
    cells.append((sig, A, idx + i0))
print(f"\nnear cells 24; peak memory so far {psutil.Process().memory_info().peak_wset/1e6:.0f} MB")

def run(fs, bits, aaf=True, interp=1, rng_mV=6.4):
    k = FA // fs
    y = signal.sosfilt(signal.butter(4, 0.4 * fs, "low", fs=FA, output="sos"), x) if aaf else x
    y = y[::k].astype(np.float64)
    q = 2 * rng_mV * 1000 / 2 ** bits
    y = np.clip(np.round(y / q) * q, -rng_mV * 1000, rng_mV * 1000 - q)
    if interp > 1:
        y = signal.resample_poly(y, interp, 1); fz = fs * interp
    else:
        fz = fs
    hi = min(6000, 0.45 * fs)
    z = signal.sosfiltfilt(signal.butter(3, [300, hi], "bandpass", fs=fz, output="sos"), y)
    sd = np.median(np.abs(z)) / 0.6745; thr = -4 * sd
    cr = np.flatnonzero((z[1:] < thr) & (z[:-1] >= thr)) + 1
    keep = []
    for c in cr:
        if not keep or c - keep[-1] > 0.0005 * fz: keep.append(c)
    det = np.array(keep, float) * FA / fz
    res = []
    for sig, A, tr in cells:
        j = np.clip(np.searchsorted(det, tr - 0.5e-3 * FA), 0, max(len(det) - 1, 0))
        res.append(np.mean(np.abs(det[j] - tr) <= 0.8e-3 * FA) if len(det) else 0.0)
    return np.array(res), sd, len(det) / DUR

print("\nbudget 160 kbit/s per channel (reference 480): hits narrow (<0.08 ms) / middle / broad (>0.11), floor, detections per s")
ref, sdr, dr = run(30_000, 16)
sig = np.array([c[0] for c in cells])
groups = [sig < 0.08, (sig >= 0.08) & (sig <= 0.11), sig > 0.11]
def show(name, r, sd, d):
    print(f"  {name:28s} " + " / ".join(f"{r[g].mean():.3f}" for g in groups) + f"   sd {sd:5.2f}  det/s {d:6.1f}")
show("30k x 16 (480k, reference)", ref, sdr, dr)
for name, args in (("10k x 16", dict(fs=10_000, bits=16)), ("10k x 16 interp x3", dict(fs=10_000, bits=16, interp=3)),
                   ("12k x 13", dict(fs=12_000, bits=13)), ("15k x 10 (150k)", dict(fs=15_000, bits=10)),
                   ("16k x 10", dict(fs=16_000, bits=10)), ("20k x 8", dict(fs=20_000, bits=8)),
                   ("30k x 5", dict(fs=30_000, bits=5)), ("30k x 5, range +-1 mV", dict(fs=30_000, bits=5, rng_mV=1.0)),
                   ("16k x 10 no aaf", dict(fs=16_000, bits=10, aaf=False)),
                   ("16k x 8, range +-1.6 mV", dict(fs=16_000, bits=8, rng_mV=1.6))):
    show(name, *run(**args))
print(f"\npeak memory {psutil.Process().memory_info().peak_wset/1e6:.0f} MB")
