"""Pilot 3 (seeds 5-7). Not for the page.
(a) Structure with no shared cause: every gauge's nozzle clogs and clears on its own (an independent
    random walk of its log rate), no jet at all. What do the spectrum rules say, and does a held-out
    test (co-smoothing on later time blocks) find anything? Against the rain gun, and the gun with clogging.
(b) Normalisation before PCA in the rain-gun world: raw counts, square root, z-scored gauges.
    Scored in clicks per bin against the true rate (a limit, for scoring only)."""
import sys, time
import numpy as np
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
NTR = 2000


def clog_world(rng, n_bins=3000, N=60, step=0.03, base_rate=1.0):
    walk = np.cumsum(step * rng.standard_normal((n_bins, N)), axis=0)
    lam = base_rate * np.exp(walk - walk.mean(0))
    return dict(y=rng.poisson(lam).astype(float), lam=lam)


def gun_clog(rng, step=0.03, **kw):
    w = F.make_field(rng, **kw)
    n, N = w["lam"].shape
    walk = np.cumsum(step * rng.standard_normal((n, N)), axis=0)
    lam = w["lam"] * np.exp(walk - walk.mean(0))
    w["lam"] = lam; w["y"] = rng.poisson(lam).astype(float)
    return w


def cosmooth_gain(Ytr, Yte, kmax=20):
    e = R.cosmooth_curve(Ytr, Yte, kmax, rng=np.random.default_rng(99))
    return 1 - e.min() / e[0], int(np.argmin(e))


print("(a) seed | world | PC1 share | first two | 80% count | PR | shuffle count | FA-cv k | co-smoothing gain on later blocks (best k)")
for seed in (5, 6, 7):
    for name, maker in (("clogging only", lambda r: clog_world(r)),
                        ("rain gun", lambda r: F.make_field(r, n_bins=3000)),
                        ("gun + clogging", lambda r: gun_clog(r, n_bins=3000))):
        rng = np.random.default_rng(seed)
        w = maker(rng)
        Y = w["y"]; Ytr, Yte = Y[:NTR], Y[NTR:]
        mu, Vt, ev = R.pca_fit(Ytr)
        s = ev / ev.sum()
        g, kg = cosmooth_gain(Ytr, Yte)
        print(f" {seed} {name:15s} {s[0]:.3f} {s[:2].sum():.3f} {R.k_share(ev, .8):3d} {ev.sum()**2/(ev**2).sum():6.2f} "
              f"{R.k_shuffle(rng, Ytr, ev):3d} {R.k_fa_cv(Ytr, 12)[0]:3d}  {g:+.3f} (k {kg})", flush=True)
    # the clean rates of the clogging world alone
    rng = np.random.default_rng(seed)
    w = clog_world(rng)
    ev = R.pca_fit(np.log(w["lam"][:NTR]))[2]; s = ev / ev.sum()
    print(f"    clogging world, log rates themselves: PC1 share {s[0]:.3f}, first two {s[:2].sum():.3f}, 80% count {R.k_share(ev, .8)}")

print("(b) normalisation, rain gun N60 peak 2 kappa 4 pressure .3; best k and its share; k by co-smoothing and its share")
for seed in (5, 6, 7):
    for peak in (0.5, 2.0):
        rng = np.random.default_rng(seed)
        w = F.make_field(rng, n_bins=3000, peak=peak)
        Y, L = w["y"], w["lam"]; Lte = L[NTR:]
        base_err = np.mean((Y[:NTR].mean(0) - Lte) ** 2)
        line = []
        for norm in ("raw", "sqrt", "z"):
            if norm == "raw":
                fwd = lambda X: X; back = lambda Z: Z
            elif norm == "sqrt":
                fwd = lambda X: np.sqrt(X + 3 / 8); back = lambda Z: np.maximum(Z, 0) ** 2 - 3 / 8
            else:
                m0, s0 = Y[:NTR].mean(0), Y[:NTR].std(0) + 1e-9
                fwd = lambda X, m0=m0, s0=s0: (X - m0) / s0; back = lambda Z, m0=m0, s0=s0: Z * s0 + m0
            Z = fwd(Y); mu, Vt, _ = R.pca_fit(Z[:NTR])
            sc = [np.mean((back(R.recon(Z[NTR:], mu, Vt, k)) - Lte) ** 2) / base_err for k in range(31)]
            kc = R.k_cosmooth(Z[:NTR], 30, rng=np.random.default_rng(99))[0]
            line.append(f"{norm}: best {int(np.argmin(sc))}:{min(sc):.3f} co-smooth {kc}:{sc[kc]:.3f}")
        print(f" seed {seed} peak {peak}: " + " | ".join(line), flush=True)
import psutil
print(f"cpu {time.process_time() - t0:.1f} s, peak MB {psutil.Process().memory_info().peak_wset/1e6:.0f}")
