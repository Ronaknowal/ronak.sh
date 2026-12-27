"""Pilot 1 (seeds 1-2): does the choice of k matter, and which rule lands near the best k?
Score: unexplained share on the test stretch = mean (estimate - true rate)^2 / mean (training mean - true rate)^2.
The true rate is read only for scoring (a limit, never an arm). Not for the page."""
import sys, time
import numpy as np
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
WORLDS = [
    ("base N60 peak2 k4 p.3", dict()),
    ("dim peak .5", dict(peak=0.5)),
    ("bright peak 8", dict(peak=8.0)),
    ("narrow kappa 16", dict(kappa=16.0)),
    ("wide kappa 1", dict(kappa=1.0)),
    ("N20", dict(N=20)),
    ("N120", dict(N=120)),
    ("no pressure", dict(sig_p=0.0)),
]
NTR = 2000
for seed in (1, 2):
    for name, kw in WORLDS:
        rng = np.random.default_rng(seed)
        w = F.make_field(rng, n_bins=3000, **kw)
        Y, L = w["y"], w["lam"]
        Ytr, Yte, Lte = Y[:NTR], Y[NTR:], L[NTR:]
        N = Y.shape[1]
        kmax = min(N, 30)
        mu, Vt, ev = R.pca_fit(Ytr)
        base_err = np.mean((mu - Lte) ** 2)
        curve = np.array([np.mean((R.recon(Yte, mu, Vt, k) - Lte) ** 2) / base_err for k in range(kmax + 1)])
        inp = np.array([np.mean((R.recon(Yte, mu, Vt, k) - Yte) ** 2) for k in range(kmax + 1)])
        mono = bool(np.all(np.diff(inp) <= 1e-12))
        k_or = int(np.argmin(curve))
        ks = {
            "80%": R.k_share(ev, 0.8), "90%": R.k_share(ev, 0.9),
            "shuffle": R.k_shuffle(rng, Ytr, ev),
            "minka": R.k_minka(Ytr),
            "FA-cv": R.k_fa_cv(Ytr, min(kmax, 20))[0],
            "cosmooth": R.k_cosmooth(Ytr, kmax, rng=np.random.default_rng(99))[0],
        }
        def sc(k):
            return float(np.mean((R.recon(Yte, mu, Vt, min(k, N)) - Lte) ** 2) / base_err)
        sd = R.smooth_cv(Ytr)
        Str, Ste = R.gauss_smooth(Ytr, sd), R.gauss_smooth(Yte, sd)
        sm = float(np.mean((Ste - Lte) ** 2) / base_err)
        mus, Vts, _ = R.pca_fit(Str)
        kc_s = R.k_cosmooth(Str, kmax, rng=np.random.default_rng(99))[0]
        smp = float(np.mean((R.recon(Ste, mus, Vts, kc_s) - Lte) ** 2) / base_err)
        cs = [float(np.mean((R.recon(Ste, mus, Vts, k) - Lte) ** 2) / base_err) for k in range(kmax + 1)]
        print(f"seed {seed} {name:24s} best k {k_or:2d} ({curve[k_or]:.3f}) | raw counts {sc(N):.3f} | "
              + " ".join(f"{a} {k}:{sc(k):.3f}" for a, k in ks.items())
              + f" | smooth sd {sd} {sm:.3f} | smooth+PCA k{kc_s} {smp:.3f} (best {int(np.argmin(cs))}:{min(cs):.3f})"
              + f" | input err monotone {mono}", flush=True)
import psutil
print(f"cpu {time.process_time() - t0:.1f} s, peak MB {psutil.Process().memory_info().peak_wset/1e6:.0f}")
