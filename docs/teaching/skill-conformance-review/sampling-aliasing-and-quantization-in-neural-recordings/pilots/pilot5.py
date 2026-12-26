"""Pilot 5 (N8, after design review round 11): N3's template and detector, analog filter third order
with its corner at f_s/4, a common detection band 300-4500 Hz beside each rate's own band.
Pilot seeds 1-3 only. Every level is [choice]; spikes narrower than N3's world are a declared extension."""
import sys, time
import numpy as np
from scipy import signal
import psutil
import n3world as W

sys.stdout.reconfigure(encoding="utf-8")
FA = W.FS; DUR = 10.0; n = int(DUR * FA)
t0 = time.process_time()

def isolated():
    print("isolated spike, analog filter 3rd order at f_s/4: peak after the filter / before; worst raw sampled / filtered; worst interpolated / filtered")
    for w in (0.2, 0.25, 0.3, 0.35, 0.5, 0.9):
        y0 = np.r_[np.zeros(4000), W.template(w), np.zeros(4000)]
        row = [f"  width {w:.2f} (ttp {W.trough_to_peak_ms(w):.3f} ms):"]
        for fs in (30_000, 20_000, 15_000, 10_000, 7_500, 5_000):
            k = FA // fs
            yf = signal.sosfilt(signal.butter(3, fs / 4, "low", fs=FA, output="sos"), y0)
            pf = yf.min(); lost = pf / y0.min()
            raw = []; itp = []
            for ph in range(0, k, max(1, k // 12)):
                s = yf[ph::k]; i = np.argmin(s); raw.append(s[i] / pf)
                lo = max(i - 32, 0); seg = s[lo:lo + 64]; up = signal.resample(seg, len(seg) * k); itp.append(up.min() / pf)
            row.append(f"{fs//1000}k {lost:.3f}/{min(raw):.3f}/{min(itp):.3f}")
        print(" ".join(row))
    # smallest rate keeping 95 % of the trough through the filter
    print("smallest f_s (on a fine grid) with the trough kept to 0.95 and 0.90 by the analog filter; f_s x trough SD")
    for w in (0.2, 0.25, 0.3, 0.35, 0.5, 0.6, 0.9):
        y0 = np.r_[np.zeros(4000), W.template(w), np.zeros(4000)]
        res = []
        for keep in (0.95, 0.90):
            for fs in np.arange(2000, 60000, 250):
                yf = signal.sosfilt(signal.butter(3, fs / 4, "low", fs=FA, output="sos"), y0)
                if yf.min() / y0.min() >= keep:
                    res.append((keep, fs)); break
        print("  width %.2f ttp %.3f: " % (w, W.trough_to_peak_ms(w)) + "  ".join(f"{k:.2f}: {fs/1000:.2f} kHz (x SD {fs*W.trough_sd_ms(w)/1000:.2f})" for k, fs in res))

def world(seed, saline=False, cells_on=True):
    rng = np.random.default_rng(seed)
    def conv_add(x, idx, amps, w):
        imp = np.zeros(n, np.float32); np.add.at(imp, idx, amps); x += signal.oaconvolve(imp, w)[:n]
    x = np.zeros(n, np.float32)
    if not saline:   # hash: far cells with widths over N3's range, scaled to 10 uV r.m.s. in N3's band
        for w in (0.35, 0.6, 0.9):
            tp = W.template(w).astype(np.float32); k = rng.poisson(2000.0 * DUR)
            conv_add(x, rng.integers(0, n - len(tp), k), rng.exponential(1.0, k).astype(np.float32), tp)
        x *= np.float32(10.0 / np.std(W.band(x[: 4 * FA].astype(np.float64), FA)))
    a = signal.sosfilt(signal.butter(3, 20_000, "low", fs=FA, output="sos"), rng.standard_normal(n)).astype(np.float32)
    x += a * np.float32(2.4 / np.std(a))
    cells = []
    if cells_on:
        widths = np.r_[rng.uniform(0.35, 0.9, 10), rng.uniform(0.2, 0.35, 6)]   # 10 in N3's range, 6 narrower [choice]
        tr0 = int(np.argmin(W.template(0.6)))
        for w in widths:
            A = rng.uniform(60, 200); tp = W.template(w).astype(np.float32)
            tt = np.cumsum(rng.exponential(1 / 6.0, 200) + 0.003); tt = tt[tt < DUR - 0.01]
            idx = (tt * FA).astype(int); conv_add(x, idx, np.full(len(idx), A, np.float32), tp)
            cells.append((W.trough_to_peak_ms(w), A, idx + tr0))
    art = np.zeros(n, np.float32)
    if cells_on:
        tg = np.arange(-0.1, 0.1, 1 / FA)
        for _ in range(4):
            c0 = rng.uniform(0.2, DUR - 0.2); amp = rng.uniform(1000, 4000) * rng.choice([-1, 1])
            i = int(c0 * FA); art[i - len(tg) // 2: i - len(tg) // 2 + len(tg)] += (amp * np.exp(-0.5 * (tg / 0.015) ** 2)).astype(np.float32)
    return x, art, cells

def digitize(x, fs, bits, rng_mV, aaf=True, corner=0.25):
    k = FA // fs
    y = signal.sosfilt(signal.butter(3, corner * fs, "low", fs=FA, output="sos"), x) if aaf else x
    y = y[::k].astype(np.float64)
    if bits is None:
        return y, 0.0
    q = 2 * rng_mV * 1000 / 2 ** bits; top = rng_mV * 1000
    clipped = np.mean((y >= top - q) | (y <= -top))
    return np.clip(np.round(y / q) * q, -top, top - q), clipped

def run(y, fs, hi, thr=None):
    bp = W.band(y, fs, 300.0, hi)
    T = W.threshold(bp) if thr is None else thr
    return W.detect(bp, T, fs) * (FA / fs), T

def near(a, b, tol):
    """for each element of a: is some element of sorted b within tol?"""
    if len(b) == 0: return np.zeros(len(a), bool)
    j = np.clip(np.searchsorted(b, a), 1, len(b) - 1)
    return np.minimum(np.abs(b[j] - a), np.abs(b[j - 1] - a)) <= tol

def score(det, cells):
    """hits per cell; other detections per s = detections near no planted spike of any near cell"""
    tol = 0.8e-3 * FA
    det = np.sort(det)
    hits = np.array([near(tr, det, tol).mean() for _, _, tr in cells])
    alltr = np.sort(np.concatenate([tr for _, _, tr in cells])) if cells else np.array([])
    return hits, (~near(det, alltr, tol)).sum() / DUR

isolated()
RATES = (30_000, 20_000, 15_000, 12_000, 10_000, 7_500)
BITS = [("x12", 12, 6.4), ("x10", 10, 6.4), ("x9", 9, 6.4), ("x8", 8, 6.4), ("x10 +-1.6", 10, 1.6), ("x8 +-1.6", 8, 1.6)]
for seed in (1, 2, 3):
    x, art, cells = world(seed)
    ttp = np.array([c[0] for c in cells])
    G = [("ttp<0.25", ttp < 0.25), ("0.25-0.33", (ttp >= 0.25) & (ttp < 0.33)), ("N3 range >=0.33", ttp >= 0.33)]
    ref, _ = digitize(x + art, 30_000, 16, 6.4)
    _, T_own = run(ref, 30_000, 6000.0)
    _, T_com = run(ref, 30_000, 4500.0)
    print(f"\nseed {seed}: cells per group " + ", ".join(f"{g} {m.sum()}" for g, m in G) + f"; reference thresholds own band {T_own:.1f}, common band {T_com:.1f} uV")
    print("  rate (16 bits)   own band, shared thr: groups | other/s    common band 300-4500, shared thr: groups | other/s    own band, own thr: groups | other/s")
    for fs in RATES:
        y, _ = digitize(x + art, fs, 16, 6.4)
        hi = min(6000.0, 0.45 * fs)
        h1, o1 = score(run(y, fs, hi, T_own)[0], cells)
        s2 = ""
        if fs >= 10_000:
            h2, o2 = score(run(y, fs, 4500.0, T_com)[0], cells); s2 = " ".join(f"{h2[m].mean():.3f}" for _, m in G) + f" | {o2:5.1f}"
        d3, T3 = run(y, fs, hi); h3, o3 = score(d3, cells)
        print(f"  {fs:6d}          " + " ".join(f"{h1[m].mean():.3f}" for _, m in G) + f" | {o1:5.1f}      {s2:32s}      " + " ".join(f"{h3[m].mean():.3f}" for _, m in G) + f" | {o3:5.1f} (thr {T3:.1f})")
    for fs in (15_000, 10_000):
        y, _ = digitize(x + art, fs, 16, 6.4, corner=0.4)
        h1, o1 = score(run(y, fs, 4500.0, T_com)[0], cells); d3, T3 = run(y, fs, 4500.0); h3, o3 = score(d3, cells)
        print(f"  {fs//1000}k corner 0.4 fs common band shared: " + " ".join(f"{h1[m].mean():.3f}" for _, m in G) + f" | {o1:5.1f};  own thr: " + " ".join(f"{h3[m].mean():.3f}" for _, m in G) + f" | {o3:5.1f} (thr {T3:.1f})")
    y, _ = digitize(x + art, 10_000, 16, 6.4, aaf=False)
    h1, o1 = score(run(y, 10_000, 4500.0, T_com)[0], cells); d3, T3 = run(y, 10_000, 4500.0); h3, o3 = score(d3, cells)
    print("  10k no filter   common band shared: " + " ".join(f"{h1[m].mean():.3f}" for _, m in G) + f" | {o1:5.1f};  own thr: " + " ".join(f"{h3[m].mean():.3f}" for _, m in G) + f" | {o3:5.1f} (thr {T3:.1f})")
    print("  bits at 30k     clip%  own thr uV  other/s  hits by group (own thr) | shared thr: hits, other/s")
    for name, b, r in BITS:
        y, cl = digitize(x + art, 30_000, b, r)
        d, T = run(y, 30_000, 6000.0); h, o = score(d, cells)
        h1, o1 = score(run(y, 30_000, 6000.0, T_own)[0], cells)
        print(f"  {name:12s}   {100*cl:5.2f}  {T:8.1f}  {o:7.1f}   " + " ".join(f"{h[m].mean():.3f}" for _, m in G) + "  |  " + " ".join(f"{h1[m].mean():.3f}" for _, m in G) + f" {o1:6.1f}")
    del x, art

print("\nfloor in 300-3000 Hz on noise-only traces (no near cells), 10 kHz, filter corner 2.5 kHz vs none, uV rms")
def bandrms(y, fs, f1, f2):
    return np.std(np.fft.irfft(np.fft.rfft(y) * ((np.fft.rfftfreq(len(y), 1 / fs) >= f1) & (np.fft.rfftfreq(len(y), 1 / fs) <= f2)), n=len(y)))
for sal in (False, True):
    for seed in (1, 2, 3):
        x, _, _ = world(seed, saline=sal, cells_on=False)
        a = digitize(x, 10_000, None, 6.4)[0]; b = digitize(x, 10_000, None, 6.4, aaf=False)[0]
        c = digitize(x, 30_000, None, 6.4)[0]
        fa, fb = bandrms(a, 10_000, 300, 2000), bandrms(b, 10_000, 300, 2000)
        print(f"  {'saline' if sal else 'tissue'} seed {seed}: 300-2000 Hz with filter {fa:6.3f}  without {fb:6.3f}  ({100*(fb/fa-1):+5.1f} %);  at 30k with filter {bandrms(c, 30_000, 300, 2000):6.3f}")
print(f"\nprocess time {time.process_time()-t0:.1f} s, peak memory {psutil.Process().memory_info().peak_wset/1e6:.0f} MB")
