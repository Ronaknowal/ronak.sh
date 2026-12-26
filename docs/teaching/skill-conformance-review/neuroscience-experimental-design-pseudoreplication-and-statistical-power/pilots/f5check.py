"""Diagnose F5 cell 0's disagreements: regenerate its first 50 studies (same seed and order as
finals.f5) and compare the REML log-likelihood at the numpy and at the statsmodels estimate."""
import sys, warnings
import numpy as np, pandas as pd
sys.path.insert(0, sys.argv[1])
import world as W
import statsmodels.formula.api as smf
warnings.simplefilter("ignore")

def ll(g, n, ybar, ss, arm):
    w = n / (1 + n * g); s0 = w.sum(); s1 = (w * arm).sum(); t0 = (w * ybar).sum(); t1 = (w * arm * ybar).sum()
    det = s0 * s1 - s1 * s1; b0 = (s1 * t0 - s1 * t1) / det; b1 = (-s1 * t0 + s0 * t1) / det
    quad = ss.sum() + (w * ybar ** 2).sum() - (b0 * t0 + b1 * t1); N = n.sum()
    return -0.5 * (np.log1p(n * g).sum() + np.log(det) + (N - 2) * np.log(quad)), b1 / np.sqrt(quad / (N - 2) * s0 / det)

n_a, icc, reps, check = 4, 0.05, 1000, 50
rng = np.random.default_rng(1800)
sa, sc = W.sds(icc)
lo, hi = 0.0, 300.0
for _ in range(80):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if W.power_between(mid, sa, sc, n_a, 41) < 0.5 else (lo, mid)
effect = (lo + hi) / 2
for label, eff in (("null", 0.0), ("alt", effect)):
    G = 2 * n_a
    n = rng.integers(2, 81, (reps, G)); arm = np.tile(np.repeat([0, 1], n_a), (reps, 1))
    raw = []
    for r in range(reps):
        vals = [100 + rng.normal(0, sa) + rng.normal(0, sc, n[r, j]) + eff * arm[r, j] for j in range(G)]
        stats_ = rng  # keep generator order identical to finals (it draws nothing else per study)
        if r < check: raw.append(vals)
    nd = higher_np = higher_sm = 0
    for r, vals in enumerate(raw):
        nn = np.array([len(v) for v in vals], float); yb = np.array([v.mean() for v in vals]); ss = np.array([((v - v.mean()) ** 2).sum() for v in vals]); a = arm[r].astype(float)
        z_np = W.lmm_reml_groups(nn[None], yb[None], ss[None], a[None])[0]
        v = np.concatenate(vals); aa = np.concatenate([np.full(len(x), a[j]) for j, x in enumerate(vals)]); an = np.concatenate([np.full(len(x), j) for j, x in enumerate(vals)])
        f = smf.mixedlm("y ~ arm", pd.DataFrame({"y": v, "arm": aa, "g": an}), groups="g").fit(reml=True)
        if not f.converged: continue
        z_sm = f.params["arm"] / f.bse["arm"]
        if (abs(z_np) > 1.96) != (abs(z_sm) > 1.96):
            nd += 1
            g_sm = f.cov_re.values[0, 0] / f.scale
            # numpy's own estimate: search finely
            gs = np.concatenate([[0], np.logspace(-6, 3, 20001)])
            lls = [ll(g, nn, yb, ss, a)[0] for g in gs]
            g_best = gs[int(np.argmax(lls))]
            l_np, zc = ll(g_best, nn, yb, ss, a); l_sm, zs2 = ll(g_sm, nn, yb, ss, a)
            print(label, r, f"z numpy {z_np:.3f} z sm {z_sm:.3f} | g numpy {g_best:.5f} ll {l_np:.4f} | g sm {g_sm:.5f} ll at sm g {l_sm:.4f} z there {zs2:.3f} | sm llf {f.llf:.4f}")
