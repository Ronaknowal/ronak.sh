"""Pilot 4 (N8): the planned main experiment in small, on pilot seeds only (1-3).
One electrode, 10 s, analog proxy 240 kHz. Every level is [choice].
Arms: rate x bits x range x analog filter. Scores: hits by trough width at the reference's threshold (shared, in uV),
hits and other detections at each arm's own 6 x MAD threshold, floor in 300-3000 Hz, clipped share."""
import sys, json
import numpy as np
from scipy import signal
import psutil

sys.stdout.reconfigure(encoding="utf-8")
FA = 240_000; DUR = 10.0; n = int(DUR * FA)
LAM = 6.0

def template(tw_ms):
    t = np.arange(-1.0e-3, 2.0e-3, 1 / FA); s = tw_ms * 1e-3
    w = -np.exp(-0.5 * (t / s) ** 2) + 0.3 * np.exp(-0.5 * ((t - 3.5 * s) / (2.5 * s)) ** 2)
    return (w / np.max(np.abs(w))).astype(np.float32), int(1.0e-3 * FA)

def world(seed, saline=False):
    rng = np.random.default_rng(seed)
    def conv_add(x, idx, amps, w):
        imp = np.zeros(n, np.float32); np.add.at(imp, idx, amps); x += signal.oaconvolve(imp, w)[:n]
    x = np.zeros(n, np.float32)
    if not saline:
        for tw in (0.06, 0.12):
            w, _ = template(tw); k = rng.poisson(3000.0 * DUR)
            conv_add(x, rng.integers(0, n - len(w), k), rng.exponential(1.0, k).astype(np.float32), w)
        sos = signal.butter(4, [300, 5000], "bandpass", fs=FA, output="sos")
        x *= np.float32(10.0 / np.std(signal.sosfiltfilt(sos, x)))
    a = signal.sosfilt(signal.butter(3, 20_000, "low", fs=FA, output="sos"), rng.standard_normal(n)).astype(np.float32)
    x += a * np.float32(2.4 / np.std(a))
    cells = []
    for c in range(16):
        tw = rng.uniform(0.04, 0.15); A = rng.uniform(50, 120)
        w, i0 = template(tw)
        tt = np.cumsum(rng.exponential(1 / 6.0, 200) + 0.003); tt = tt[tt < DUR - 0.01]
        idx = (tt * FA).astype(int); conv_add(x, idx, np.full(len(idx), A, np.float32), w)
        cells.append((tw, A, idx + i0))
    # slow artifacts: 4 bumps of 1-4 mV lasting about 40 ms (movement-like) [choice]
    art = np.zeros(n, np.float32); tg = np.arange(-0.1, 0.1, 1 / FA)
    for _ in range(4):
        c0 = rng.uniform(0.2, DUR - 0.2); amp = rng.uniform(1000, 4000) * rng.choice([-1, 1])
        i = int(c0 * FA); bump = amp * np.exp(-0.5 * (tg / 0.015) ** 2)
        art[i - len(tg) // 2: i - len(tg) // 2 + len(tg)] += bump.astype(np.float32)
    # the amplifier's high-pass (first order, 300 Hz) removes most of the slow bump before the converter? No:
    # we place the range question before any digital high-pass, as a wideband channel would see it.
    return x, art, cells

def digitize(x, fs, bits, rng_mV, aaf):
    k = FA // fs
    y = signal.sosfilt(signal.butter(3, 0.4 * fs, "low", fs=FA, output="sos"), x) if aaf else x
    y = y[::k].astype(np.float64)
    if bits is None:
        return y, 0.0
    q = 2 * rng_mV * 1000 / 2 ** bits; top = rng_mV * 1000
    clipped = np.mean((y >= top - q) | (y <= -top))
    return np.clip(np.round(y / q) * q, -top, top - q), clipped

def detect(y, fs, thr=None):
    hi = min(6000, 0.45 * fs)
    z = signal.sosfiltfilt(signal.butter(3, [300, hi], "bandpass", fs=fs, output="sos"), y)
    mad = np.median(np.abs(z))
    T = -LAM * mad if thr is None else thr
    cr = np.flatnonzero((z[1:] < T) & (z[:-1] >= T)) + 1
    keep = []
    for c in cr:
        if not keep or c - keep[-1] > 0.0005 * fs: keep.append(c)
    return np.array(keep, float) * FA / fs, T, mad

def score(det, cells):
    hits, used = [], 0
    for tw, A, tr in cells:
        if len(det) == 0: hits.append(0.0); continue
        j = np.clip(np.searchsorted(det, tr - 0.8e-3 * FA), 0, len(det) - 1)
        ok = np.abs(det[j] - tr) <= 0.8e-3 * FA
        hits.append(ok.mean()); used += ok.sum()
    return np.array(hits), (len(det) - used) / DUR

ARMS = [("30k x16 +-6.4", 30_000, 16, 6.4, True), ("30k no-quant", 30_000, None, 6.4, True),
        ("20k x16", 20_000, 16, 6.4, True), ("15k x16", 15_000, 16, 6.4, True), ("12k x16", 12_000, 16, 6.4, True),
        ("10k x16", 10_000, 16, 6.4, True), ("10k x16 no-aaf", 10_000, 16, 6.4, False),
        ("30k x12", 30_000, 12, 6.4, True), ("30k x10", 30_000, 10, 6.4, True), ("30k x9", 30_000, 9, 6.4, True),
        ("30k x8", 30_000, 8, 6.4, True), ("30k x8 +-1.6", 30_000, 8, 1.6, True), ("30k x10 +-1.6", 30_000, 10, 1.6, True),
        ("30k x6 +-0.4", 30_000, 6, 0.4, True)]

out = {}
for seed in (1, 2, 3):
    x, art, cells = world(seed)
    tw = np.array([c[0] for c in cells]); g_n, g_b = tw < 0.08, tw > 0.11
    ref_y, _ = digitize(x + art, 30_000, 16, 6.4, True)
    _, Tref, _ = detect(ref_y, 30_000)
    print(f"\nseed {seed}: shared threshold {Tref:.1f} uV; narrow cells {g_n.sum()}, broad {g_b.sum()}")
    print("  arm               clip%   shared: narrow broad other/s | own: T uV  narrow broad other/s")
    for name, fs, bits, r, aaf in ARMS:
        y, clip = digitize(x + art, fs, bits, r, aaf)
        d1, _, _ = detect(y, fs, Tref); h1, o1 = score(d1, cells)
        d2, T2, _ = detect(y, fs); h2, o2 = score(d2, cells)
        print(f"  {name:17s} {100*clip:5.2f}   {h1[g_n].mean():.3f} {h1[g_b].mean():.3f} {o1:6.1f} | {T2:7.1f}  {h2[g_n].mean():.3f} {h2[g_b].mean():.3f} {o2:6.1f}")
        out.setdefault(name, []).append([clip, h1[g_n].mean(), h1[g_b].mean(), o1, T2, h2[g_n].mean(), h2[g_b].mean(), o2])
    del x, art

print("\nfloor in 300-3000 Hz, seed 1: tissue vs saline, 10 kHz with and without the analog filter (uV rms)")
def band(xx, fs, f1, f2):
    ff, p = signal.welch(xx, fs=fs, nperseg=int(fs * 0.05)); m = (ff >= f1) & (ff <= f2)
    return np.sqrt(np.trapezoid(p[m], ff[m]))
for sal in (False, True):
    x, art, cells = world(1, saline=sal)
    # floor without near cells: rebuild noise only by subtracting is messy; use a world with cells, read the median of short-window rms instead
    a = digitize(x, 10_000, None, 6.4, True)[0]; b = digitize(x, 10_000, None, 6.4, False)[0]
    print(f"  {'saline' if sal else 'tissue'}: with filter {band(a,10_000,300,3000):6.2f}  without {band(b,10_000,300,3000):6.2f}  (includes near-cell spikes)")
print(f"\npeak memory {psutil.Process().memory_info().peak_wset/1e6:.0f} MB")
json.dump(out, open(sys.argv[0].replace('.py', '.json'), 'w'))
