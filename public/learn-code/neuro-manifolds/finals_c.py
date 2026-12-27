"""Experiment C: structure with no shared cause. One seed per call.

    python finals_c.py <seed>        writes runs/c_<seed>.json

Three worlds: clogging only (every nozzle drifts on its own, no jet), the rain gun, the gun with clogging.
Square-root counts; the first 2,000 bins fit, the last 1,000 are scored. For each world:
spectrum numbers, the shuffle line's count, factor analysis's count, and the held-out-gauges gain
1 - (best scored error over q) / (scored error at q = 0), with the same gain after each of 19 slides
(every gauge slid in time by its own offset) and after each of 9 reversals (a random half of the gauges
run backwards in time, which keeps each gauge's drift but has no wrap-around jump).
"""
import json, os, sys, time
import numpy as np
import field as F
import rules as R

NTR, NB = 2000, 3000
MAKERS = {
    "clogging only": lambda r: F.clog_world(r, n_bins=NB),
    "rain gun": lambda r: F.make_field(r, n_bins=NB),
    "gun + clogging": lambda r: F.gun_clog(r, n_bins=NB),
}


def gain(Z):
    e = R.heldout_curve(Z[:NTR], Z[NTR:], 20)
    return float(1 - e.min() / e[0])


def reverse_half(rng, Z):
    flip = rng.random(Z.shape[1]) < 0.5
    out = Z.copy()
    out[:, flip] = Z[::-1, flip]
    return out


def run(seed):
    t0 = time.process_time()
    out = {"seed": seed, "worlds": {}}
    for name, maker in MAKERS.items():
        rng = np.random.default_rng(seed)
        w = maker(rng)
        Z = np.sqrt(w["K"] + 3 / 8)
        mu, Vt, var = R.pca_fit(Z[:NTR])
        s = var / var.sum()
        clean = np.log(w["R"][:NTR]) if name == "clogging only" else w["R"][:NTR]
        vc = R.pca_fit(clean)[2]
        row = {
            "PC1 share": float(s[0]), "first two": float(s[:2].sum()), "80% count": R.q_share(var, 0.8),
            "PR": float(var.sum() ** 2 / (var ** 2).sum()),
            "clean 80% count": R.q_share(vc, 0.8), "clean PC1 share": float(vc[0] / vc.sum()),
            "shuffle count": R.q_shuffle(rng, Z[:NTR], var)[0], "factor analysis count": R.q_fa(Z[:NTR], 12),
            "gain": gain(Z),
            "slid gains": [gain(R.slide(rng, Z)) for _ in range(19)],
            "reversed gains": [gain(reverse_half(rng, Z)) for _ in range(9)],
        }
        if seed == 2101:
            mu2, Vt2, _ = R.pca_fit(Z)
            sc = (Z - mu2) @ Vt2[:2].T
            row["scores_first_600"] = np.round(sc[:600], 4).tolist()
            row["variances"] = var.tolist()
        out["worlds"][name] = row
    out["cpu_s"] = time.process_time() - t0
    return out


if __name__ == "__main__":
    seed = int(sys.argv[1])
    res = run(seed)
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/c_{seed}.json", "w", encoding="utf-8", newline="\n") as fh:
        json.dump(res, fh)
    print(f"c {seed}: {res['cpu_s']:.1f} s")
