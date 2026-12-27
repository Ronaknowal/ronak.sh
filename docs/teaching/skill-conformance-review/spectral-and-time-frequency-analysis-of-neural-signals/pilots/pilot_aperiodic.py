"""Pilot E3: an aperiodic change read as a rhythm change.

Sessions of 60 s at fs = 500 Hz, made by shaping white Gaussian noise to a target density:
aperiodic 10^b * f^-chi (pivoted at 20 Hz) plus an alpha peak, a Gaussian in log10 power
of height h (log10 units) at 10 Hz with SD 1.2 Hz. Conditions change ONE thing.
Measures read from a Welch density (2 s Hann, half overlap):
  band      mean power in a band, in dB (the counted rule)
  relative  band power / power in 1-45 Hz, in dB
  flank     dB of 8-12 Hz above a straight line in log-log through 5-7 and 13-15 Hz
  fit       dB of the largest point in 8-12 Hz above a log-log line fitted on 2-45 Hz with 6-14 Hz left out
Seeds 1-3 (pilot). Nothing here is printed on the page.
"""
import sys, time
import numpy as np
from scipy.signal import welch

sys.stdout.reconfigure(encoding="utf-8")
FS, DUR = 500, 60.0
BANDS = {"theta 4-8": (4, 8), "alpha 8-12": (8, 12), "beta 13-30": (13, 30), "gamma 30-45": (30, 45)}


def target(f, chi, off_db, h, pivot=20.0):
    ap = np.zeros_like(f)
    ap[1:] = (f[1:] / pivot) ** (-chi)
    peak = 10 ** (h * np.exp(-(f - 10) ** 2 / (2 * 1.2 ** 2)))
    return ap * 10 ** (off_db / 10) * peak


def make(rng, chi, off_db, h):
    n = int(DUR * FS)
    f = np.fft.rfftfreq(n, 1 / FS)
    z = (rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * np.sqrt(target(f, chi, off_db, h))
    return np.fft.irfft(z, n)


def measures(x):
    f, p = welch(x, fs=FS, window="hann", nperseg=2 * FS, noverlap=FS, detrend=False)
    out = {}
    tot = p[(f >= 1) & (f <= 45)].mean()
    for k, (a, b) in BANDS.items():
        bp = p[(f >= a) & (f <= b)].mean()
        out["band " + k] = 10 * np.log10(bp)
        out["relative " + k] = 10 * np.log10(bp / tot)
    lf, lp = np.log10(f[1:]), np.log10(p[1:])
    ff = f[1:]
    fl = ((ff >= 5) & (ff <= 7)) | ((ff >= 13) & (ff <= 15))
    c = np.polyfit(lf[fl], lp[fl], 1)
    al = (ff >= 8) & (ff <= 12)
    out["flank alpha"] = 10 * np.mean(lp[al] - np.polyval(c, lf[al]))
    fit = (ff >= 2) & (ff <= 45) & ~((ff >= 6) & (ff <= 14))
    c2 = np.polyfit(lf[fit], lp[fit], 1)
    out["fit alpha"] = 10 * np.max(lp[al] - np.polyval(c2, lf[al]))
    out["fit exponent"] = -c2[0]
    return out


COND = {"base": (2.0, 0.0, 0.5), "exponent 1.7": (1.7, 0.0, 0.5), "offset +3 dB": (2.0, 3.0, 0.5),
        "peak +0.3 (log10)": (2.0, 0.0, 0.8)}


def main():
    t0 = time.process_time()
    for seed in (1, 2, 3):
        rng = np.random.default_rng(seed)
        res = {c: [measures(make(rng, *v)) for _ in range(20)] for c, v in COND.items()}
        keys = res["base"][0].keys()
        print("seed", seed, "(change from base, mean over 20 sessions; SD of sessions in brackets)")
        for c in list(COND)[1:]:
            line = []
            for k in keys:
                d = np.array([r[k] for r in res[c]]) - np.mean([r[k] for r in res["base"]])
                line.append("%s %+.2f(%.2f)" % (k, d.mean(), d.std()))
            print("  %-18s " % c + " | ".join(line))
    print("processor s %.1f" % (time.process_time() - t0))


if __name__ == "__main__":
    main()
