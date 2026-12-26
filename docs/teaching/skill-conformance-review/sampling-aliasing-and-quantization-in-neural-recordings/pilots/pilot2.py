"""Pilot 2 (N8): detection vs rate, LFP taken by dropping samples, quantization vs floor, averaging below one step.
All levels are [choice]. Analog proxy 240 kHz.
"""
import sys, time
import numpy as np
from scipy import signal

sys.stdout.reconfigure(encoding="utf-8")
FA = 240_000
DUR = 10.0
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
rng = np.random.default_rng(seed)
t0 = time.process_time()
n = int(DUR * FA)

def template(sig_ms):
    t = np.arange(-1.0e-3, 2.0e-3, 1 / FA)
    s = sig_ms * 1e-3
    w = -np.exp(-0.5 * (t / s) ** 2) + 0.3 * np.exp(-0.5 * ((t - 3.5 * s) / (2.5 * s)) ** 2)
    return w / np.max(np.abs(w)), int(1.0e-3 * FA)   # waveform, index of trough

def spikes(sig, amp_uV, rate, refr=0.003):
    w, i0 = template(sig)
    isi = rng.exponential(1 / rate, int(rate * DUR * 2)) + refr
    tt = np.cumsum(isi); tt = tt[tt < DUR - 0.01]
    idx = (tt * FA).astype(int)
    imp = np.zeros(n); imp[idx] = amp_uV
    return signal.fftconvolve(imp, w)[:n], idx + i0   # trace, trough indices

def hash_trace(level_uV):
    x = np.zeros(n)
    for sig in (0.12, 0.06):
        w, _ = template(sig)
        k = rng.poisson(3000.0 * DUR)
        idx = rng.integers(0, n - len(w), k)
        imp = np.zeros(n); np.add.at(imp, idx, rng.exponential(1.0, k))
        x += signal.fftconvolve(imp, w)[:n]
    sos = signal.butter(4, [300, 5000], "bandpass", fs=FA, output="sos")
    return x * level_uV / np.std(signal.sosfiltfilt(sos, x))

def amp_noise(rms_uV, bw=20_000):
    x = signal.sosfilt(signal.butter(3, bw, "low", fs=FA, output="sos"), rng.standard_normal(n))
    return x * rms_uV / np.std(x)

hsh = hash_trace(10.0); amp = amp_noise(2.4)
broad, ib = spikes(0.12, 80.0, 10.0)
narrow, inr = spikes(0.06, 60.0, 10.0)
x = hsh + amp + broad + narrow

print("(a) detection: 4 x MAD, negative crossings, digital band 300 Hz to min(6 kHz, 0.45 fs), zero-phase")
print("     fs   aaf   hits broad  hits narrow  other/s   MAD-sigma uV")
for fs in (7_500, 10_000, 15_000, 20_000, 30_000):
    k = FA // fs
    for aaf in (False, True):
        y = signal.sosfilt(signal.butter(4, 0.4 * fs, "low", fs=FA, output="sos"), x) if aaf else x
        y = y[::k]
        hi = min(6000, 0.45 * fs)
        z = signal.sosfiltfilt(signal.butter(3, [300, hi], "bandpass", fs=fs, output="sos"), y)
        sd = np.median(np.abs(z)) / 0.6745
        thr = -4 * sd
        cr = np.flatnonzero((z[1:] < thr) & (z[:-1] >= thr)) + 1
        # refractory merge 0.5 ms
        keep = [cr[0]] if len(cr) else []
        for c in cr[1:]:
            if c - keep[-1] > 0.0005 * fs: keep.append(c)
        det = np.array(keep) * k  # in proxy samples
        delay = int(0.3e-3 * FA) if aaf else 0
        def hits(true):
            j = np.searchsorted(det, true - int(0.4e-3 * FA))
            ok = (j < len(det)) & (np.abs(det[np.minimum(j, len(det) - 1)] - true) <= int(0.8e-3 * FA))
            return ok
        hb, hn = hits(ib), hits(inr)
        used = hb.sum() + hn.sum()
        print(f"  {fs:6d}  {str(aaf):5s}  {hb.mean():.3f}       {hn.mean():.3f}       {(len(det) - used) / DUR:6.1f}   {sd:6.2f}")

print("\n(b) field potential at 2,500 per s taken from the 30 kHz stream")
# LFP: pink noise 1-300 Hz, 40 uV rms [choice]
w = rng.standard_normal(n)
f = np.fft.rfftfreq(n, 1 / FA); W = np.fft.rfft(w); W[1:] /= np.sqrt(f[1:]); W[0] = 0
W[(f < 1) | (f > 300)] = 0
lfp = np.fft.irfft(W, n); lfp *= 40.0 / np.std(lfp)
fast = (x)  # everything that is not the field
s30 = signal.sosfilt(signal.butter(4, 12_000, "low", fs=FA, output="sos"), fast + lfp)[::8]
s30_fast = signal.sosfilt(signal.butter(4, 12_000, "low", fs=FA, output="sos"), fast)[::8]
def band(xx, fs, f1, f2):
    ff, p = signal.welch(xx, fs=fs, nperseg=int(fs * 0.5)); m = (ff >= f1) & (ff <= f2)
    return np.sqrt(np.trapezoid(p[m], ff[m]))
dropped = s30_fast[::12]
filtered = signal.decimate(s30_fast, 12, ftype="fir", zero_phase=True)
for lo, hi in ((1, 30), (30, 100), (100, 300)):
    print(f"  band {lo:3d}-{hi:3d} Hz: field alone {band(signal.decimate(signal.sosfilt(signal.butter(4,12000,'low',fs=FA,output='sos'),lfp)[::8],12,ftype='fir',zero_phase=True),2500,lo,hi):6.2f} uV | "
          f"spike-band activity, every 12th sample {band(dropped,2500,lo,hi):6.2f} | filtered first {band(filtered,2500,lo,hi):6.2f}")

print("\n(c) quantization of the 30 kHz tissue trace (range +-6.4 mV) [choice]")
y = signal.sosfilt(signal.butter(4, 12_000, "low", fs=FA, output="sos"), x)[::8]
zb = signal.butter(3, [300, 6000], "bandpass", fs=30_000, output="sos")
ref = np.std(signal.sosfiltfilt(zb, y))
for b in (6, 8, 10, 12, 16):
    q = 12_800.0 / 2 ** b
    yq = np.round(y / q) * q
    e = yq - y
    got = np.std(signal.sosfiltfilt(zb, yq))
    rule = np.sqrt(ref ** 2 + (q ** 2 / 12) * (5700 / 15000))
    print(f"  {b:2d} bits  step {q:7.3f} uV  error rms {np.std(e):6.3f} (q/sqrt12 {q/np.sqrt(12):6.3f})  "
          f"band floor {got:6.3f} vs {ref:6.3f}; rule {rule:6.3f}")

print("\n(d) a slow bump of 0.3 steps, averaged over trials, noise sigma in steps")
q = 1.0; L = 200
bump = 0.3 * np.exp(-0.5 * ((np.arange(L) - 100) / 20) ** 2)
for sig in (0.0, 0.1, 0.2, 0.3, 0.5, 1.0):
    for N in (100, 1000, 10000):
        tr = bump + sig * rng.standard_normal((N, L))
        avg = np.round(tr / q).mean(0) * q
        err = np.sqrt(np.mean((avg - bump) ** 2)) / np.sqrt(np.mean(bump ** 2))
        print(f"  sigma {sig:3.1f} q  trials {N:5d}: error of the average / size of the bump {err:6.3f}")

print("\n(e) is the error q/sqrt12 and unrelated to the input? slow sine of 3 steps amplitude + noise sigma")
tt = np.arange(200_000)
s = 3.0 * np.sin(2 * np.pi * tt / 997.3)
for sig in (0.0, 0.1, 0.2, 0.3, 0.5, 1.0):
    v = s + sig * rng.standard_normal(len(s))
    e = np.round(v) - v
    sp = np.abs(np.fft.rfft(e)); sp[0] = 0
    peak_share = (np.sort(sp ** 2)[-10:].sum() / (sp ** 2).sum())
    print(f"  sigma {sig:3.1f}: error rms / (1/sqrt12) {np.std(e)*np.sqrt(12):.3f}  corr(error, input) {np.corrcoef(e, s)[0,1]:+.3f}  share of error power in 10 largest lines {peak_share:.3f}")
print(f"\nprocess time {time.process_time() - t0:.1f} s")
import psutil; print(f"peak memory {psutil.Process().memory_info().peak_wset/1e6:.0f} MB")
