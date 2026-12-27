"""E1: one record, many estimators, against an exactly known density.  (sections 4 and 5)

The world: an AR(1) background (a Lorentzian; or the same pole twice, falling as 1/f^4 above its
knee: the steep background) plus two narrow resonances at 18 and 22 Hz, sampled 1000 times a second.
Records of 4 s (and 16 s).  Every estimate is a one-sided density, compared with the exact one on its
own frequency grid, in dB.

usage
  python estimators.py <seed>        one world: 200 records of 4 s and 30 of 16 s on each background
writes runs/e1_<seed>.json
"""
import json
import os
import sys
import time
import tracemalloc

import numpy as np

import world as W

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
FS = W.FS_E1

ARMS = {
    "periodogram, rectangular": lambda x: W.periodogram(x, FS, "rect"),
    "periodogram, Hann": lambda x: W.periodogram(x, FS, "hann"),
    "periodogram, Hann, padded 4x": lambda x: W.periodogram(x, FS, "hann", pad=4),
    "Welch 0.5 s": lambda x: W.welch_density(x, FS, 0.5),
    "Welch 1 s": lambda x: W.welch_density(x, FS, 1.0),
    "Welch 2 s": lambda x: W.welch_density(x, FS, 2.0),
    "multitaper NW 2": lambda x: W.multitaper(x, FS, 2),
    "multitaper NW 3": lambda x: W.multitaper(x, FS, 3),
    "multitaper NW 4": lambda x: W.multitaper(x, FS, 4),
    "multitaper NW 4, low-bias": lambda x: W.multitaper(x, FS, 4, low_bias=True),
    "multitaper NW 6": lambda x: W.multitaper(x, FS, 6),
    "multitaper NW 8": lambda x: W.multitaper(x, FS, 8),
    "smoothed m 1": lambda x: W.smoothed(x, FS, 1),
    "smoothed m 2": lambda x: W.smoothed(x, FS, 2),
    "smoothed m 4": lambda x: W.smoothed(x, FS, 4),
    "smoothed m 6": lambda x: W.smoothed(x, FS, 6),
    "smoothed m 8": lambda x: W.smoothed(x, FS, 8),
}
LONG = ["periodogram, Hann", "multitaper NW 4"]
LAB = ["periodogram, Hann", "Welch 0.5 s", "Welch 1 s", "Welch 2 s", "multitaper NW 2", "multitaper NW 4",
       "multitaper NW 8", "smoothed m 2", "smoothed m 4", "smoothed m 8"]


def two_peaks(f, p):
    a = p[(f >= 17) & (f <= 19)].max()
    b = p[(f >= 21) & (f <= 23)].max()
    d = p[(f >= 19.5) & (f <= 20.5)].min()
    return bool(10 * np.log10(min(a, b) / d) >= 1.0)


def score(estimates, steep):
    f = estimates[0][0]
    P = np.array([e[1] for e in estimates])
    err = 10 * np.log10(P / W.true_density(f, steep)[None, :])
    s6 = (f >= 50) & (f <= 70)
    s2 = (f >= 2) & (f <= 100)
    s4 = (f >= 200) & (f <= 400)
    return {
        "sd_db": float(err[:, s6].std(axis=0, ddof=1).mean()),
        "bias_2_100": float(err[:, s2].mean()),
        "bias_50_70": float(err[:, s6].mean()),
        "error_200_400": float(err[:, s4].mean()),
        "two_peaks": float(np.mean([two_peaks(f, p) for p in P])),
        "n": len(estimates),
    }


def main():
    tracemalloc.start()
    t0 = time.process_time()
    seed = int(sys.argv[1])
    rng = np.random.default_rng(seed)
    out = {"seed": seed, "backgrounds": {}}
    for steep in (False, True):
        name = "steep" if steep else "shallow"
        recs = [W.ar_world(rng, 4 * FS, steep) for _ in range(200)]
        longs = [W.ar_world(rng, 16 * FS, steep) for _ in range(30)]
        res = {}
        lab = {}
        for arm, fn in ARMS.items():
            est = [fn(x) for x in recs]
            res[arm] = score(est, steep)
            if not steep and arm in LAB:
                f = est[0][0]
                sel = (f >= 10) & (f <= 40)
                lab[arm] = {"f": [round(v, 3) for v in f[sel]], "db": [[round(float(v), 1) for v in 10 * np.log10(e[1][sel])] for e in est[:8]]}
            print("%s %-30s sd %.3f dB  bias(2-100) %+.3f  error(200-400) %+.3f  two peaks %.3f"
                  % (name, arm, res[arm]["sd_db"], res[arm]["bias_2_100"], res[arm]["error_200_400"], res[arm]["two_peaks"]), flush=True)
        for arm in LONG:
            r = score([ARMS[arm](x) for x in longs], steep)
            res[arm + ", 16 s"] = r
            if not steep and arm == "periodogram, Hann":
                f, p = ARMS[arm](longs[0])
                sel = (f >= 10) & (f <= 40)
                lab[arm + ", 16 s"] = {"f": [round(v, 4) for v in f[sel]], "db": [[round(float(v), 1) for v in 10 * np.log10(ARMS[arm](x)[1][sel])] for x in longs[:8]]}
            print("%s %-30s sd %.3f dB  bias(2-100) %+.3f  error(200-400) %+.3f  two peaks %.3f"
                  % (name, arm + ", 16 s", r["sd_db"], r["bias_2_100"], r["error_200_400"], r["two_peaks"]), flush=True)
        out["backgrounds"][name] = res
        if not steep:
            ft = np.arange(10, 40.001, 0.1)
            lab["truth"] = {"f": [round(v, 1) for v in ft], "db": [round(float(v), 2) for v in 10 * np.log10(W.true_density(ft))]}
            out["lab"] = lab
    out["concentration"] = {str(nw): [float(r) for r in W.tapers(4 * FS, nw)[1]] for nw in (2, 3, 4, 6, 8)}
    out["process_seconds"] = time.process_time() - t0
    out["peak_mb"] = tracemalloc.get_traced_memory()[1] / 1e6
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    with open(os.path.join(HERE, "runs", "e1_%d.json" % seed), "w", encoding="utf-8") as fh:
        json.dump(out, fh)
    print("processor s %.1f, peak traced memory %.0f MB" % (out["process_seconds"], out["peak_mb"]))


if __name__ == "__main__":
    main()
