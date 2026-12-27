"""Experiment A: how many axes to keep? One world and one seed per call.

    python finals_a.py <world> <seed>        writes runs/a_<world>_<seed>.json

Score U: mean (estimate - true rate)^2 over the 1,000 scored bins, divided by the same for the
training mean: "the unexplained share, of the training mean's error, against the true rate".
The true rate is read only to score; no rule sees it. Every rule runs under both transforms.
"""
import json, os, sys, time
import numpy as np
import field as F
import rules as R

WORLDS = {
    "base": {}, "dim": {"peak": 0.5}, "bright": {"peak": 8.0}, "wide": {"nu": 1.0}, "narrow": {"nu": 16.0},
    "n20": {"N": 20}, "n120": {"N": 120}, "nopressure": {"sig_pres": 0.0},
}
NTR, NB = 2000, 3000
RAW_SEEDS = range(2101, 2111)   # the budget cut fixed before the finals: raw counts on 10 seeds, square root on 20


def run(world, seed):
    t0 = time.process_time()
    rng = np.random.default_rng(seed)
    w = F.make_field(rng, n_bins=NB, **WORLDS[world])
    K, Rt = w["K"], w["R"]
    Rte = Rt[NTR:]
    N = K.shape[1]
    qmax = min(N, 30)
    denom = float(np.mean((K[:NTR].mean(0) - Rte) ** 2))
    out = {"world": world, "seed": seed, "N": N, "denominator": denom, "transforms": {}}
    for name, (fwd, back) in R.TRANSFORMS.items():
        if name == "raw" and seed not in RAW_SEEDS:
            continue
        Z = fwd(K)
        Ztr, Zte = Z[:NTR], Z[NTR:]
        mu, Vt, var = R.pca_fit(Ztr)
        U = lambda est: float(np.mean((back(est) - Rte) ** 2) / denom)
        curve = [U(R.recon(Zte, mu, Vt, q)) for q in range(N + 1)]
        inp = [float(np.mean((R.recon(Zte, mu, Vt, q) - Zte) ** 2)) for q in range(N + 1)]
        q_sh, line = R.q_shuffle(rng, Ztr, var)
        chosen = {
            "80% rule": R.q_share(var, 0.8), "90% rule": R.q_share(var, 0.9), "largest gap": R.q_gap(var),
            "library's choice": R.q_library(Ztr), "shuffle line": q_sh,
            "held-out gauges": R.q_heldout(Ztr, qmax), "factor analysis": R.q_fa(Ztr, min(qmax, 20)),
        }
        arms = {k: {"q": q, "U": curve[q]} for k, q in chosen.items()}
        noise = float(Ztr.mean()) if name == "raw" else 0.25
        est, n_pos = R.shrink(Zte, mu, Vt, var, noise)
        arms["shrink each axis"] = {"q": n_pos, "U": U(est)}
        arms["send every gauge"] = {"q": N, "U": curve[N]}
        arms["training mean"] = {"q": 0, "U": curve[0]}
        sd, sd_errs = R.smooth_width(Ztr)
        Str, Ste = R.smooth(Ztr, sd), R.smooth(Zte, sd)
        arms["smoothing alone"] = {"q": None, "U": U(Ste), "sd": sd}
        mus, Vts, _ = R.pca_fit(Str)
        qs = R.q_heldout(Str, qmax)
        curve_s = [U(R.recon(Ste, mus, Vts, q)) for q in range(N + 1)]
        arms["smoothing + PCA"] = {"q": qs, "U": curve_s[qs], "sd": sd}
        qb = int(np.argmin(curve))
        arms["best kept count"] = {"q": qb, "U": curve[qb]}
        out["transforms"][name] = {
            "arms": arms, "U_curve": curve, "U_curve_smoothed": curve_s,
            "input_error_curve": inp, "input_error_monotone": bool(np.all(np.diff(inp) <= 1e-12)),
            "variances": var.tolist(), "shuffle_line": line.tolist(), "smooth_sd_errors": sd_errs,
        }
        if seed == 2101:                   # one gauge over 60 s for the lab, with the rebuilt rates for every q
            g = int(np.argmax(w["rmax"]))
            sl = slice(NTR, NTR + 60)
            out["transforms"][name]["trace"] = {
                "gauge": g, "K": K[sl, g].tolist(), "R": Rt[sl, g].tolist(),
                "rebuilt": [back(R.recon(Zte[:60], mu, Vt, q))[:, g].tolist() for q in range(min(N, 30) + 1)],
            }
    out["cpu_s"] = time.process_time() - t0
    return out


if __name__ == "__main__":
    world, seed = sys.argv[1], int(sys.argv[2])
    res = run(world, seed)
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/a_{world}_{seed}.json", "w", encoding="utf-8", newline="\n") as fh:
        json.dump(res, fh)
    print(f"a {world} {seed}: {res['cpu_s']:.1f} s")
