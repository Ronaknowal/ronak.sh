"""Experiment B: one hidden angle, many straight axes. One seed per call.

    python finals_b.py <seed>        writes runs/b_<seed>.json

Four settings (narrowness 4 or 16, pressure SD 0 or 0.3), N = 60, peak 2, 6,000 bins: the first 4,000 fit,
the last 2,000 are scored. The jet's direction is read back from
  - the angle of (PC1, PC2) and of (PC2, PC3),
  - the angle of a 2-D Isomap (fitted on every second training bin) with 5, 10 or 20 neighbours on
    smoothed counts and 10 neighbours on counts,
  - the vector sum: angle of sum_i (K_i - mean K_i) e^(i xi_i),
each on counts and on smoothed counts. A picture's angle is known only up to rotation and reflection:
both are fitted on the training bins and applied unchanged to the scored bins.
The two-nearest-neighbour estimate d_int is computed on clean rates, counts and smoothed counts.
"""
import json, os, sys, time
import numpy as np
from sklearn.manifold import Isomap
from sklearn.neighbors import NearestNeighbors
import field as F
import rules as R

SETTINGS = [(4.0, 0.0), (4.0, 0.3), (16.0, 0.0), (16.0, 0.3)]
NB, NTR = 6000, 4000


def two_nn(X, rng, m=2000):
    """d_int = n / sum log(r2 / r1) over m points (ties at r1 = 0 dropped and counted)."""
    X = X[rng.choice(len(X), m, replace=False)] if len(X) > m else X
    d, _ = NearestNeighbors(n_neighbors=3).fit(X).kneighbors(X)
    ok = d[:, 1] > 0
    return float(ok.sum() / np.sum(np.log(d[ok, 2] / d[ok, 1]))), int((~ok).sum())


def circ_err_deg(a, b):
    return np.degrees(np.abs(np.angle(np.exp(1j * (a - b)))))


def read_angle(a, xi):
    """Fit the rotation and reflection on training bins; return mean |error| (deg) on scored bins."""
    best = None
    for sgn in (1, -1):
        off = np.angle(np.mean(np.exp(1j * (xi[:NTR] - sgn * a[:NTR]))))
        e_tr = circ_err_deg(sgn * a[:NTR] + off, xi[:NTR]).mean()
        if best is None or e_tr < best[0]:
            best = (e_tr, sgn, off)
    return float(circ_err_deg(best[1] * a[NTR:] + best[2], xi[NTR:]).mean())


def run(seed):
    t0 = time.process_time()
    out = {"seed": seed, "settings": []}
    for nu, sp in SETTINGS:
        rng = np.random.default_rng(seed)
        w = F.make_field(rng, n_bins=NB, N=60, nu=nu, sig_pres=sp)
        K, Rt, xi = w["K"], w["R"], w["xi"]
        sd, _ = R.smooth_width(K[:NTR])
        S = R.smooth(K, sd)
        row = {"nu": nu, "sig_pres": sp, "smooth_sd": sd, "d_int": {}, "error_deg": {}}
        for name, X in (("clean rates", Rt), ("counts", K), ("smoothed counts", S)):
            row["d_int"][name] = two_nn(X, rng)[0]
        var_c = R.pca_fit(Rt)[2]
        row["PR clean"] = float(var_c.sum() ** 2 / (var_c ** 2).sum())
        row["80% clean"] = R.q_share(var_c, 0.8)
        for name, X in (("counts", K), ("smoothed counts", S)):
            mu, Vt, _ = R.pca_fit(X[:NTR])
            Z = (X - mu) @ Vt[:3].T
            row["error_deg"][f"PC1-PC2, {name}"] = read_angle(np.arctan2(Z[:, 1], Z[:, 0]), xi)
            row["error_deg"][f"PC2-PC3, {name}"] = read_angle(np.arctan2(Z[:, 2], Z[:, 1]), xi)
            vs = (X - X[:NTR].mean(0)) @ np.exp(1j * w["xi_i"])
            row["error_deg"][f"vector sum, {name}"] = read_angle(np.angle(vs), xi)
            for nb in ((5, 10, 20) if name == "smoothed counts" else (10,)):
                iso = Isomap(n_neighbors=nb, n_components=2).fit(X[:NTR:2])
                Zi = np.vstack([iso.transform(X[i:i + 1000]) for i in range(0, len(X), 1000)])
                row["error_deg"][f"Isomap {nb}, {name}"] = read_angle(np.arctan2(Zi[:, 1], Zi[:, 0]), xi)
        out["settings"].append(row)
    out["cpu_s"] = time.process_time() - t0
    return out


if __name__ == "__main__":
    seed = int(sys.argv[1])
    res = run(seed)
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/b_{seed}.json", "w", encoding="utf-8", newline="\n") as fh:
        json.dump(res, fh)
    print(f"b {seed}: {res['cpu_s']:.1f} s")
