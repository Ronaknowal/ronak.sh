"""Pilot 2 (seeds 3-4): one hidden direction, how many straight axes?
(a) exact spectrum of the clean rates (even gauges, jet direction uniform, no pressure) from Bessel
    functions, against a simulated spectrum; participation ratio and the 80% count, by kappa.
(b) two-nearest-neighbour intrinsic dimension (Facco et al.: d = n / sum log(r2/r1)) on clean rates,
    raw counts, smoothed counts.
(c) reading the jet direction back: angle of (PC1, PC2), of (PC2, PC3), of a 2-D Isomap,
    and the brightest gauge (the hand rule). Not for the page."""
import sys, time
import numpy as np
from scipy.special import ive
from sklearn.manifold import Isomap
from sklearn.neighbors import NearestNeighbors
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()


def exact_spectrum(kappa, nmax=200):
    In = ive(np.arange(1, nmax + 1), kappa)      # I_n(kappa) e^-kappa
    lam = np.repeat(In ** 2, 2)                    # cos and sin pair per harmonic
    return lam / lam.sum()


def pr(ev):
    return ev.sum() ** 2 / (ev ** 2).sum()


def twonn(X, rng, m=2000):
    if len(X) > m:
        X = X[rng.choice(len(X), m, replace=False)]
    d, _ = NearestNeighbors(n_neighbors=3).fit(X).kneighbors(X)
    r1, r2 = d[:, 1], d[:, 2]
    ok = r1 > 0
    mu = r2[ok] / r1[ok]
    return ok.sum() / np.sum(np.log(mu)), int((~ok).sum())


def circ_err(a, b):
    return np.degrees(np.abs(np.angle(np.exp(1j * (a - b)))))


def best_rot_err(est, theta):
    """Angle read from a 2-D embedding is known only up to rotation and reflection: fit both on train."""
    best = None
    for sgn in (1, -1):
        off = np.angle(np.mean(np.exp(1j * (theta - sgn * est))))
        e = circ_err(sgn * est + off, theta)
        if best is None or e.mean() < best.mean():
            best = e
    return best


print("(a) exact share of clean-rate variance and counts, even gauges, uniform jet, no pressure")
for kappa in (0.5, 1, 2, 4, 8, 16, 32):
    s = exact_spectrum(kappa)
    c = np.cumsum(s)
    print(f"  kappa {kappa:5}: PR {pr(s):6.2f}  80% needs {int(np.searchsorted(c, .8) + 1):3d}  "
          f"90% {int(np.searchsorted(c, .9) + 1):3d}  first two keep {c[1]:.3f}")
for kappa in (4, 16):
    rng = np.random.default_rng(3)
    w = F.make_field(rng, n_bins=20000, N=120, kappa=kappa, sig_p=0.0, even=True, speed_sd=0.0)
    ev = R.pca_fit(w["lam"])[2]
    ev = ev / ev.sum()
    print(f"  simulated kappa {kappa} (N120, even, sizes vary 0.3 log-sd): PR {pr(ev):.2f}, 80% needs {R.k_share(ev, .8)}")

print("(b,c) seeds 3-4, N60, peak 2, 6000 bins; train 4000 / test 2000")
for seed in (3, 4):
    for kappa, sig_p in ((4, 0.0), (4, 0.3), (16, 0.3), (4, 0.6)):
        rng = np.random.default_rng(seed)
        w = F.make_field(rng, n_bins=6000, N=60, kappa=kappa, sig_p=sig_p)
        Y, L, th = w["y"], w["lam"], w["theta"]
        sd = R.smooth_cv(Y[:4000])
        S = R.gauss_smooth(Y, sd)
        ids = {nm: twonn(X, rng)[0] for nm, X in (("clean", L), ("counts", Y), ("smoothed", S))}
        evc = R.pca_fit(L)[2]; evy = R.pca_fit(Y)[2]
        out = {}
        for nm, X in (("counts", Y), ("smoothed", S)):
            mu, Vt, _ = R.pca_fit(X[:4000])
            Z = (X - mu) @ Vt[:3].T
            for lab, (i, j) in (("PC1-2", (0, 1)), ("PC2-3", (1, 2))):
                a = np.arctan2(Z[:, j], Z[:, i])
                best = None
                for sgn in (1, -1):
                    off = np.angle(np.mean(np.exp(1j * (th[:4000] - sgn * a[:4000]))))
                    etr = circ_err(sgn * a[:4000] + off, th[:4000]).mean()
                    if best is None or etr < best[0]:
                        best = (etr, sgn, off)
                out[f"{nm} {lab}"] = circ_err(best[1] * a[4000:] + best[2], th[4000:]).mean()
            iso = Isomap(n_neighbors=10, n_components=2).fit(X[:4000][::2])
            Zi = iso.transform(X)
            a = np.arctan2(Zi[:, 1], Zi[:, 0])
            best = None
            for sgn in (1, -1):
                off = np.angle(np.mean(np.exp(1j * (th[:4000] - sgn * a[:4000]))))
                etr = circ_err(sgn * a[:4000] + off, th[:4000]).mean()
                if best is None or etr < best[0]:
                    best = (etr, sgn, off)
            out[f"{nm} isomap"] = circ_err(best[1] * a[4000:] + best[2], th[4000:]).mean()
            out[f"{nm} brightest"] = circ_err(w["phi"][np.argmax(X[4000:] / w["pk"], axis=1)], th[4000:]).mean()
        print(f" seed {seed} kappa {kappa:2} pressure {sig_p}: smooth sd {sd}; TwoNN " +
              " ".join(f"{k} {v:.2f}" for k, v in ids.items()) +
              f"; PR clean {pr(evc):.2f} counts {pr(evy):.2f}; 80% clean {R.k_share(evc, .8)} counts {R.k_share(evy, .8)}")
        print("    mean |error| deg (test): " + " ".join(f"{k} {v:.1f}" for k, v in out.items()), flush=True)
import psutil
print(f"cpu {time.process_time() - t0:.1f} s, peak MB {psutil.Process().memory_info().peak_wset/1e6:.0f}")
