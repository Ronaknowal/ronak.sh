"""E4 to E7: coherence, spikes in the field band, a filter that makes a rhythm, many pixels.

usage
  python extras.py coherence <seed>   E4 (section 10): 2,000 simulated sets per case, single Hann taper, 20 Hz
  python extras.py spikes <seed>      E5 (section 9): one world of N3's spike shape in a field band
  python extras.py filtered <seed>    E6 (section 10): pink noise through an 8-12 Hz band-pass
  python extras.py pixels <seed>      E7 (Deeper part): 200 data sets without any effect, 500 permutations each
writes runs/e4567_<mode>_<seed>.json
"""
import json
import os
import sys
import time

import numpy as np
from scipy.ndimage import gaussian_filter, label
from scipy.signal import butter, fftconvolve, hilbert, sosfiltfilt, welch
from scipy.signal.windows import hann
from scipy.stats import t as tdist

import world as W
import spikeshape

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))


# ------------------------------------------------------------------ E4
def coef(x, fs=1000, f0=20):
    """Hann-weighted Fourier coefficient at f0 of each row (1 s rows)."""
    n = x.shape[-1]
    w = hann(n, sym=False)
    e = np.exp(-2j * np.pi * f0 * np.arange(n) / fs)
    return (x * w) @ e


def coherency(X, Y):
    return np.sum(X * np.conj(Y), -1) / np.sqrt(np.sum(np.abs(X) ** 2, -1) * np.sum(np.abs(Y) ** 2, -1))


def coherence_run(rng):
    sets, n = 2000, 1000
    out = {"independent": {}}
    for ntr in (5, 10, 20, 50, 100):
        c2 = []
        for _ in range(sets // 100):
            X = coef(rng.standard_normal((100, ntr, n)))
            Y = coef(rng.standard_normal((100, ntr, n)))
            c2.append(np.abs(coherency(X, Y)) ** 2)
        c2 = np.concatenate(c2)
        out["independent"][str(ntr)] = {"mean_c2": float(c2.mean()), "expected": 1 / ntr}
        print("independent, %3d trials: mean |C|^2 %.4f (1/N_tr = %.4f)" % (ntr, c2.mean(), 1 / ntr), flush=True)
    ntr = 20

    def batch(make):
        res = []
        for _ in range(sets // 100):
            x, y = make()
            res.append(coherency(coef(x), coef(y)))
        return np.concatenate(res)

    def indep():
        return rng.standard_normal((100, ntr, n)), rng.standard_normal((100, ntr, n))

    def coupled():
        x = rng.standard_normal((100, ntr, n))
        return x, x + rng.standard_normal((100, ntr, n))

    def shuffled():
        x, y = coupled()
        perm = np.array([rng.permutation(ntr) for _ in range(100)])
        return x, np.take_along_axis(y, perm[:, :, None], axis=1)

    def mixing():
        s = rng.standard_normal((100, ntr, n))
        return s + 0.5 * rng.standard_normal((100, ntr, n)), 0.5 * s + 0.5 * rng.standard_normal((100, ntr, n))

    def lagged():
        z = rng.standard_normal((100, ntr, n + 5))
        return z[..., 5:], z[..., :n] + rng.standard_normal((100, ntr, n))   # y lags x by 5 ms

    cases = {"independent, 20 trials": indep, "coupled at zero lag": coupled, "coupled, trials shuffled": shuffled,
             "one source mixed into both (a = 0.5)": mixing, "coupled with a 5 ms lag": lagged}
    out["cases"] = {}
    for name, make in cases.items():
        C = batch(make)
        out["cases"][name] = {"mean_abs_c": float(np.abs(C).mean()), "mean_c2": float((np.abs(C) ** 2).mean()),
                              "mean_abs_im": float(np.abs(C.imag).mean()), "mean_angle_deg": float(np.degrees(np.angle(C.mean())))}
        print("%-38s mean |C| %.3f  mean |C|^2 %.4f  mean |Im C| %.4f  angle of mean C %+.1f deg" % (
            name, np.abs(C).mean(), (np.abs(C) ** 2).mean(), np.abs(C.imag).mean(), np.degrees(np.angle(C.mean()))), flush=True)
    return out


# ------------------------------------------------------------------ E5
def spikes_run(rng):
    fs, dur = spikeshape.FS, 20.0
    n = int(fs * dur)
    f = np.fft.rfftfreq(n, 1 / fs)
    amp = np.where((f >= 1) & (f <= 300), 1 / np.maximum(f, 1), 0.0)
    fld = np.fft.irfft((rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * amp, n)
    fld = 40 * fld / fld.std()                                     # 40 uV r.m.s. field [choice]
    g = np.fft.irfft((rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * np.exp(-(f - 50) ** 2 / (2 * 4.0 ** 2)), n)
    gamma = 10 * g / g.std()                                       # 10 uV r.m.s. rhythm at 50 Hz [choice]
    amps = rng.uniform(50, 150, 5)                                 # trough sizes, uV [choice]
    tpl = spikeshape.template(0.6)
    sos = butter(8, 300, fs=fs, output="sos")
    out = {"amps": amps.tolist(), "ttp_ms": W.trough_to_peak(0.6), "rates": {}}

    def field_band(x):
        y = sosfiltfilt(sos, x)[::20]
        return welch(y, fs=1000, nperseg=1000, noverlap=500)

    trains = {}
    for R in (0, 2, 5, 10, 20, 40):
        sp = np.zeros(n)
        for a in amps:
            hits = rng.random(n) < R / fs
            sp[hits] -= a
        trains[R] = fftconvolve(sp, tpl, mode="same")
        fq, p = field_band(fld + trains[R])
        out["rates"][str(R)] = {"hg": float(p[(fq >= 80) & (fq <= 200)].mean()), "low": float(p[(fq >= 4) & (fq <= 30)].mean()),
                                "density": [float(v) for v in p[:301]]}
    fq, pg = field_band(fld + trains[10] + gamma)
    out["gamma_density"] = [float(v) for v in pg[:301]]
    out["freqs"] = [float(v) for v in fq[:301]]
    print("world: trough sizes %s uV, trough-to-peak %.3f ms" % (np.round(amps, 1).tolist(), out["ttp_ms"]))
    for R, r in out["rates"].items():
        print("R %2s Hz: 80-200 Hz %.4f uV^2/Hz, 4-30 Hz %.3f uV^2/Hz" % (R, r["hg"], r["low"]), flush=True)
    return out


# ------------------------------------------------------------------ E6
def filtered_run(rng):
    fs, n = 500, 600 * 500
    x = W.pink(rng, n, 1.0, fs)
    sos = butter(4, [8, 12], btype="band", fs=fs, output="sos")
    y = sosfiltfilt(sos, x)
    pw = np.abs(hilbert(y)) ** 2
    pw = pw[fs * 5:-fs * 5]
    med = np.median(pw)
    out = {"share": float(np.mean(pw > 6 * med)), "mean_over_median": float(pw.mean() / med), "seconds": 590}
    print("pink noise through 8-12 Hz: share above 6 x median %.5f (1/64 = %.5f), mean/median %.4f (1/ln 2 = %.4f)"
          % (out["share"], 1 / 64, out["mean_over_median"], 1 / np.log(2)))
    return out


# ------------------------------------------------------------------ E7
def tmap(a, b):
    na, nb = len(a), len(b)
    va, vb = a.var(0, ddof=1), b.var(0, ddof=1)
    sp = ((na - 1) * va + (nb - 1) * vb) / (na + nb - 2)
    return (a.mean(0) - b.mean(0)) / np.sqrt(sp * (1 / na + 1 / nb))


def max_mass(t, thr):
    best = 0.0
    for sgn in (1, -1):
        lab, k = label(sgn * t > thr)
        if k:
            masses = np.bincount(lab.ravel(), weights=np.abs(t).ravel())[1:]
            best = max(best, masses.max())
    return best


def pixels_run(rng):
    nsets, ntr, perms, shape = 200, 20, 500, (30, 100)
    npix = shape[0] * shape[1]
    thr = tdist.ppf(0.975, 2 * ntr - 2)
    share, any_pixel, bonf, clus = [], [], [], []
    tb = tdist.ppf(1 - 0.025 / npix, 2 * ntr - 2)
    for s in range(nsets):
        maps = np.array([gaussian_filter(rng.standard_normal(shape), (2, 4)) for _ in range(2 * ntr)])
        t = tmap(maps[:ntr], maps[ntr:])
        share.append(np.mean(np.abs(t) > thr))
        any_pixel.append(bool(np.any(np.abs(t) > thr)))
        bonf.append(bool(np.any(np.abs(t) > tb)))
        obs = max_mass(t, thr)
        null = []
        for _ in range(perms):
            p = rng.permutation(2 * ntr)
            null.append(max_mass(tmap(maps[p[:ntr]], maps[p[ntr:]]), thr))
        clus.append(bool(obs > np.quantile(null, 0.95)))
    out = {"n_sets": nsets, "n_pix": npix, "share_pixels": float(np.mean(share)), "any_pixel": float(np.mean(any_pixel)),
           "bonferroni_fwer": float(np.mean(bonf)), "cluster_fwer": float(np.mean(clus)), "t_threshold": float(thr),
           "t_bonferroni": float(tb)}
    print("200 data sets without an effect, %d pixels each: share of pixels below the 5 %% level %.4f; sets with at least one %.3f;"
          " Bonferroni %.3f; cluster test %.3f" % (npix, out["share_pixels"], out["any_pixel"], out["bonferroni_fwer"], out["cluster_fwer"]))
    return out


def main():
    t0 = time.process_time()
    mode, seed = sys.argv[1], int(sys.argv[2])
    rng = np.random.default_rng(seed)
    out = {"coherence": coherence_run, "spikes": spikes_run, "filtered": filtered_run, "pixels": pixels_run}[mode](rng)
    out["seed"] = seed
    out["process_seconds"] = time.process_time() - t0
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    with open(os.path.join(HERE, "runs", "e4567_%s_%d.json" % (mode, seed)), "w", encoding="utf-8") as fh:
        json.dump(out, fh)
    print("processor s %.1f" % out["process_seconds"])


if __name__ == "__main__":
    main()
