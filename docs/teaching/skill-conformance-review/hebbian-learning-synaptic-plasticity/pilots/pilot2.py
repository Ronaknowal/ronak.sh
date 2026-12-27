"""Pilot 2: (a) multiplicative vs subtractive with sections that sing a little together;
(b) the counted rule (store the bars, take the top eigenvector) against Oja's rule, equal samples;
(c) BCM against Oja on songs. Development seeds only."""
import time
import numpy as np
from choir import world, draw, top_eig, cosang, ALTO, TENOR, SOLO, DRONE

t0 = time.process_time()
mu, C = world(rho_x=0.25)
big = draw(np.random.default_rng(999), 400000, mu, C)
eC, lC = top_eig(np.cov(big.T))
grp = lambda w: [round(float(np.mean(w[g])), 3) for g in (ALTO, TENOR, SOLO, DRONE)]
print("(a) e1(C) groups", grp(eC), "eigs", np.round(lC[:3], 3))


def oja_c(X, eta, w=None, tau_mean=1000.0):
    w = np.full(12, 0.05) if w is None else w.copy()
    xbar = X[:1].mean(0).copy()
    for x in X:
        xc = x - xbar; y = float(w @ xc)
        w += eta * y * (xc - y * w)
        xbar += (x - xbar) / tau_mean
    return w


def subtr(X, eta, wmax, w0=0.25):
    """Subtractive normalisation: the mean change is taken from the synapses that are free to move,
    so the sum of weights stays at its start (12 x w0)."""
    w = np.full(12, w0); xbar = X[:1].mean(0).copy()
    for x in X:
        xc = x - xbar; y = float(w @ xc)
        dw = eta * y * xc
        free = np.ones(12, bool)
        for _ in range(12):
            d = dw.copy(); d[free] -= dw[free].mean(); d[~free] = 0
            new = w + d
            stuck = free & ((new < 0) | (new > wmax))
            if not stuck.any():
                break
            free &= ~stuck
        w = np.clip(new, 0, wmax)
        xbar += (x - xbar) / 1000.0
    return w


X = draw(np.random.default_rng(1), 20000, mu, C)
wm = oja_c(X, 1e-3); ws = subtr(X, 1e-3, 0.75)
print("    multiplicative (Oja, centred):", grp(wm), "cos e1", round(cosang(wm, eC), 4))
print("    subtractive (sum fixed, bounds 0..0.75, sum 3):", grp(ws), "cos e1", round(cosang(ws, eC), 4))

# (b) counted rule vs Oja, angle to e1(C) in degrees
def ang(w):
    if not np.isfinite(w).all() or np.linalg.norm(w) == 0:
        return 90.0
    return float(np.degrees(np.arccos(min(1.0, cosang(w, eC)))))

etas = [1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 1e-1, 3e-1]
print("(b) n, best eta (tuning seeds 101-110), median angle: Oja | counted rule (seeds 201-220)")
for n in [50, 200, 1000, 5000]:
    tune = {e: np.median([ang(oja_c(draw(np.random.default_rng(s), n, mu, C), e, tau_mean=min(1000.0, n / 2))) for s in range(101, 111)]) for e in etas}
    eb = min(tune, key=tune.get)
    oj, cr = [], []
    for s in range(201, 221):
        Xs = draw(np.random.default_rng(s), n, mu, C)
        oj.append(ang(oja_c(Xs, eb, tau_mean=min(1000.0, n / 2))))
        cr.append(ang(top_eig(np.cov(Xs.T))[0]))
    print(f"    n={n:5d} eta={eb:g} tune={[round(tune[e],1) for e in etas]}  Oja {np.median(oj):6.2f}  counted {np.median(cr):6.2f}  Oja worse in {sum(o > c for o, c in zip(oj, cr))}/20")

# (c) songs: 4 songs, each a set of voices singing loudly
rng = np.random.default_rng(5)
songs = np.zeros((4, 12))
songs[0, [0, 1, 2, 3, 8]] = 3; songs[1, [4, 5, 6, 7, 8]] = 3; songs[2, [0, 1, 4, 5, 9]] = 3; songs[3, [2, 3, 6, 7, 10]] = 3
songs += 0.5


def bars(rng, n):
    k = rng.integers(0, 4, n)
    return np.maximum(songs[k] + 0.3 * rng.standard_normal((n, 12)), 0), k


def sel(w):
    r = songs @ w
    r = np.maximum(r, 0)
    return np.round(r, 2), round(float(1 - (r.sum() - r.max()) / (3 * r.max())), 3) if r.max() > 0 else None


def bcm(X, eta, tau_th, y0=1.0, seed=0):
    w = np.random.default_rng(seed).uniform(0.02, 0.08, 12); th = 0.0
    for x in X:
        y = max(float(w @ x), 0.0)
        w += eta * x * y * (y - th)
        w = np.maximum(w, 0.0)
        th += (y * y / y0 - th) / tau_th
    return w, th


def oja_raw(X, eta):
    w = np.full(12, 0.05)
    for x in X:
        y = float(w @ x); w += eta * y * (x - y * w)
    return w

print("(c) responses to the 4 songs and selectivity (1 = answers one song only, 0 = all equal)")
for seed in range(1, 6):
    Xb, _ = bars(np.random.default_rng(seed), 40000)
    wb, th = bcm(Xb, 2e-4, 50.0, seed=seed)
    print("    BCM seed", seed, sel(wb), "theta", round(th, 2))
for k in range(4):
    print("    imprint of song", k, "(weights = one bar of it, no learning)", sel(np.maximum(songs[k] + 0.3 * np.random.default_rng(k).standard_normal(12), 0)))
for th_fixed in (2.0, 4.0):
    w = np.full(12, 0.05); Xb, _ = bars(np.random.default_rng(1), 40000)
    for x in Xb:
        y = max(float(w @ x), 0.0); w = np.maximum(w + 2e-4 * x * y * (y - th_fixed), 0)
        if not np.isfinite(w).all() or w.max() > 1e6: break
    print("    BCM with fixed threshold", th_fixed, "max weight", float(w.max()), sel(w) if np.isfinite(w).all() and w.max() < 1e6 else "ran away")
wo = oja_raw(bars(np.random.default_rng(1), 40000)[0], 1e-3)
print("    Oja raw", sel(wo))
print("cpu s", round(time.process_time() - t0, 1))
