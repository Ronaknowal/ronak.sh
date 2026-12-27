"""Which impedance reading tells that a wire electrode's insulation has failed?

A simulation of chronic wire electrodes. Nothing here is a measurement of an electrode, an
animal or a person. Every value is a choice; the form of the encapsulation part follows
Sankar et al. 2014 (protein encapsulation in series, a cellular layer as R parallel C).

    Z = R_s(t) + Z_enc(t) + [ Z_site(t) || Z_crack(t) || 1/(j w C_ins) ]
    Z_site  = CPE(Q_CPE r_g(t), n) || R_ct / r_g(t)      site; r_g = roughening
    Z_enc   = R_en(t) + (R_cell(t) || C_cell)            encapsulation
    Z_crack = R_sp + CPE(Q_CPE S_cr(t), n)               metal exposed through the insulation

Question on a check day: is a crack of at least LABEL tip areas present (S_cr >= LABEL)?
Electrodes with 0 < S_cr < LABEL are not scored.

    python readings.py <setting> <first run> <last run>     writes runs/<setting>.json
    python readings.py lab                                  writes runs/lab.json (spectra for the lab)
"""
import json
import sys
import time
from pathlib import Path

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent
DAYS = [30, 60, 90, 120, 180]
ALL_DAYS = [1] + DAYS
N = 2000

DEFAULTS = dict(
    noise=0.03,          # measurement scatter of log|Z| and of the phase (radians)
    fmax=1e4,            # highest frequency measured (Hz); lowest 10 Hz
    nfreq=13,            # frequencies, log-spaced
    rough=1.0,           # 0 switches site roughening off
    leak_median=0.5,     # median largest crack, in tip areas
    leak_share=0.5,      # share of electrodes that get a crack
    enc_median=100e3,    # median peak encapsulation resistance R_en (ohm)
    label=0.1,           # crack size that counts as "failed" (tip areas)
)
SETTINGS = {
    "default": {},
    "rough_off": {"rough": 0.0},
    "fmax_2k": {"fmax": 2e3},
    "noise_0.01": {"noise": 0.01},
    "noise_0.10": {"noise": 0.10},
    "leak_0.2": {"leak_median": 0.2},
    "leak_1.0": {"leak_median": 1.0},
    "enc_30k": {"enc_median": 30e3},
    "enc_300k": {"enc_median": 300e3},
    "share_0.25": {"leak_share": 0.25},
    "share_0.75": {"leak_share": 0.75},
    "label_0.05": {"label": 0.05},
    "label_0.2": {"label": 0.2},
    "nfreq_25": {"nfreq": 25},
}


def cpe(Q, n, w):
    return 1.0 / (Q * (1j * w) ** n)


def par(*zs):
    return 1.0 / sum(1.0 / z for z in zs)


def freqs_of(p):
    return np.logspace(1, np.log10(p["fmax"]), p["nfreq"])


def impedance(w, Rs, Q, n, Rct, rg, Cins, Ren, Ccell, Scr, Rsp):
    """Arrays broadcast: electrode parameters as columns, angular frequencies as a row."""
    zsite = par(cpe(Q * rg, n, w), Rct / rg)
    z = par(zsite, 1 / (1j * w * Cins))
    zc = Rsp + cpe(np.maximum(Q * Scr, 1e-30), n, w)
    z = np.where(Scr > 0, par(z, zc), z)
    zenc = Ren + par(2 * Ren, 1 / (1j * w * Ccell))
    return Rs + zenc + z


def draw(rng, p):
    e = dict(
        Q=2e-9 * np.exp(0.3 * rng.standard_normal(N)),
        n=rng.uniform(0.8, 0.9, N),
        Rs0=rng.uniform(5e3, 20e3, N),
        Cins=rng.uniform(0.1e-9, 0.3e-9, N),
        Rpk=p["enc_median"] * np.exp(0.6 * rng.standard_normal(N)),
        tp=rng.uniform(7, 31, N),
        pl=rng.uniform(0.3, 0.7, N),
        leak=rng.random(N) < p["leak_share"],
        smax=p["leak_median"] * np.exp(0.7 * rng.standard_normal(N)),
        tg=rng.uniform(10, 60, N),
        Rsp=rng.uniform(10e3, 50e3, N),
        rmax=p["rough"] * rng.uniform(0.0, 0.8, N),
        tc=rng.uniform(30, 200, N),
        rsfac=rng.uniform(0, 0.14, N),
    )
    e["Rct"] = 20e6 * (2e-9 / e["Q"])
    e["ton"] = np.where(e["leak"], rng.uniform(14, 180, N), np.inf)
    return e


def state(e, t):
    """Time courses (days)."""
    Ren = e["Rpk"] * (e["pl"] * (1 - np.exp(-t / 7)) + (1 - e["pl"]) * (t / e["tp"]) * np.exp(1 - t / e["tp"]))
    rg = 1 + e["rmax"] * (1 - np.exp(-t / e["tc"]))
    Scr = np.where(t > e["ton"], e["smax"] * (1 - np.exp(-(t - e["ton"]) / e["tg"])), 0.0)
    Rs = e["Rs0"] * (1 + e["rsfac"] * (1 - np.exp(-t / e["tc"])))
    return Ren, rg, Scr, Rs


def simulate(seed, p):
    rng = np.random.default_rng(seed)
    f = freqs_of(p)
    w = 2 * np.pi * f[None, :]
    e = draw(rng, p)
    c = lambda v: v[:, None]
    Z = np.zeros((N, len(ALL_DAYS), len(f)), complex)
    S = np.zeros((N, len(ALL_DAYS)))
    RG = np.zeros((N, len(ALL_DAYS)))
    for k, t in enumerate(ALL_DAYS):
        Ren, rg, Scr, Rs = state(e, t)
        S[:, k], RG[:, k] = Scr, rg
        Z[:, k, :] = impedance(w, c(Rs), c(e["Q"]), c(e["n"]), c(e["Rct"]), c(rg), c(e["Cins"]),
                               c(Ren), 1e-9, c(Scr), c(e["Rsp"]))
    eps = p["noise"] * (rng.standard_normal(Z.shape) + 1j * rng.standard_normal(Z.shape))
    return Z * np.exp(eps), S, RG, f


def one_number(Z, f, k):
    """Each reading at check-day index k (k >= 1), larger = more like a crack."""
    i1k = int(np.argmin(np.abs(f - 1000)))
    m, ph = np.abs(Z), np.angle(Z)
    return {
        "1 kHz below day one": -np.log(m[:, k, i1k] / m[:, 0, i1k]),
        "1 kHz fall from its own peak": -np.log(m[:, k, i1k] / m[:, :k + 1, i1k].max(1)),
        "phase change at 1 kHz": ph[:, k, i1k] - ph[:, 0, i1k],
        "lowest frequency below day one": -np.log(m[:, k, 0] / m[:, 0, 0]),
        "highest frequency below day one": -np.log(m[:, k, -1] / m[:, 0, -1]),
    }


def spectrum_features(Z, k):
    return np.hstack([np.log(np.abs(Z[:, k, :]) / np.abs(Z[:, 0, :])), np.angle(Z[:, k, :]) - np.angle(Z[:, 0, :])])


def bal(pred, y):
    return 0.5 * (pred[y].mean() + (~pred[~y]).mean())


def tune(x, y):
    """One threshold over 201 quantiles; first best on a tie. Returns threshold, index."""
    qs = np.quantile(x, np.linspace(0, 1, 201))
    best, bi = -1.0, 0
    for i, q in enumerate(qs):
        b = bal(x >= q, y)
        if b > best + 1e-12:
            best, bi = b, i
    return qs[bi], bi


def tune_or(x1, x2, y):
    """Two thresholds, crack if either reading passes its own; 41 x 41 quantiles."""
    q1 = np.quantile(x1, np.linspace(0, 1, 41))
    q2 = np.quantile(x2, np.linspace(0, 1, 41))
    best, bij = -1.0, (0, 0)
    for i, a in enumerate(q1):
        for j, b in enumerate(q2):
            s = bal((x1 >= a) | (x2 >= b), y)
            if s > best + 1e-12:
                best, bij = s, (i, j)
    return q1[bij[0]], q2[bij[1]], bij


def logistic(X, y, ridge, iters=60):
    mu, sd = X.mean(0), X.std(0) + 1e-12
    A = np.hstack([(X - mu) / sd, np.ones((len(X), 1))])
    b = np.zeros(A.shape[1])
    for _ in range(iters):
        q = 1 / (1 + np.exp(-np.clip(A @ b, -30, 30)))
        W = q * (1 - q) + 1e-9
        H = A.T @ (A * W[:, None]) + ridge * np.eye(len(b))
        b -= np.linalg.solve(H, A.T @ (q - y) + ridge * b)
    return lambda Xn: np.hstack([(Xn - mu) / sd, np.ones((len(Xn), 1))]) @ b


RIDGES = [1e-4, 1e-3, 1e-2, 0.1, 1.0]


def fit_logistic(X, y):
    """Ridge chosen on halves of the tuning electrodes, then refitted on all; threshold tuned."""
    h = len(y) // 2
    scores = []
    for r in RIDGES:
        g = logistic(X[:h], y[:h].astype(float), r)
        thr, _ = tune(g(X[:h]), y[:h])
        scores.append(bal(g(X[h:]) >= thr, y[h:]))
    r = RIDGES[int(np.argmax(scores))]
    g = logistic(X, y.astype(float), r)
    thr, idx = tune(g(X), y)
    return g, thr, idx, r


def run(setting, r):
    p = dict(DEFAULTS, **SETTINGS[setting])
    Zt, St, RGt, f = simulate(3700 + r, p)
    Zs, Ss, RGs, _ = simulate(3750 + r, p)
    out = {"setting": setting, "run": r, "tuning_seed": 3700 + r, "scoring_seed": 3750 + r, "days": {}}
    for k, d in enumerate(ALL_DAYS):
        if k == 0:
            continue
        kt = (St[:, k] == 0) | (St[:, k] >= p["label"])
        ks = (Ss[:, k] == 0) | (Ss[:, k] >= p["label"])
        yt, ys = St[kt, k] >= p["label"], Ss[ks, k] >= p["label"]
        rt, rs = one_number(Zt, f, k), one_number(Zs, f, k)
        res, idx = {}, {}
        for name in rt:
            thr, i = tune(rt[name][kt], yt)
            res[name], idx[name] = bal(rs[name][ks] >= thr, ys), i
        res["calendar"], idx["calendar"] = 0.5, None       # one date per check day: a check, .50 by construction
        res["never failed"], idx["never failed"] = 0.5, None
        a, b, ij = tune_or(rt["lowest frequency below day one"][kt], rt["1 kHz fall from its own peak"][kt], yt)
        res["two readings, either"] = bal((rs["lowest frequency below day one"][ks] >= a) | (rs["1 kHz fall from its own peak"][ks] >= b), ys)
        idx["two readings, either"] = list(ij)
        two = lambda R, keep: np.column_stack([R["lowest frequency below day one"][keep], R["1 kHz fall from its own peak"][keep]])
        g, thr, i, rr = fit_logistic(two(rt, kt), yt)
        res["two readings, logistic"], idx["two readings, logistic"] = bal(g(two(rs, ks)) >= thr, ys), i
        Xt, Xs = spectrum_features(Zt, k)[kt], spectrum_features(Zs, k)[ks]
        g, thr, i, rr = fit_logistic(Xt, yt)
        res["all frequencies, logistic"], idx["all frequencies, logistic"] = bal(g(Xs) >= thr, ys), i
        ridge_all = rr
        Xt2 = np.column_stack([Xt, np.log(RGt[kt, k])])
        Xs2 = np.column_stack([Xs, np.log(RGs[ks, k])])
        g, thr, i, _ = fit_logistic(Xt2, yt)
        res["limit: all frequencies and the hidden roughening"] = bal(g(Xs2) >= thr, ys)
        idx["limit: all frequencies and the hidden roughening"] = i
        out["days"][str(d)] = {
            "balanced_accuracy": res, "threshold_index": idx, "ridge_all": ridge_all,
            "scored_cracked": int(ys.sum()), "scored_intact": int((~ys).sum()),
            "left_out_small": int((~ks).sum()),
        }
    return out


def main_runs(setting, r0, r1):
    t0 = time.process_time()
    runs = [run(setting, r) for r in range(r0, r1 + 1)]
    cpu = time.process_time() - t0
    path = HERE / "runs" / f"{setting}.json"
    old = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"runs": [], "cpu_seconds": 0.0}
    keep = [x for x in old["runs"] if not (r0 <= x["run"] <= r1)]
    data = {"setting": setting, "change": SETTINGS[setting], "defaults": DEFAULTS,
            "runs": sorted(keep + runs, key=lambda x: x["run"]), "cpu_seconds": old["cpu_seconds"] + cpu}
    path.write_text(json.dumps(data, indent=1), encoding="utf-8")
    print(f"{setting} runs {r0}-{r1}: {cpu:.1f} processor s")


NO_ENC = 1e-12  # "no encapsulation" in the lab: 3 picoohms in series, so that R_cell = 2 R_en is not zero


def lab():
    """Spectra of one middle electrode for the lab's states, and the default 1 kHz crossing."""
    p = dict(DEFAULTS)
    f = np.logspace(1, 4, 31)
    w = 2 * np.pi * f
    base = dict(Rs=12.5e3, Q=2e-9, n=0.85, Rct=20e6, Cins=0.2e-9, Rsp=30e3)
    out = {"freqs": f.tolist(), "states": []}
    for enc in (0.0, 100e3, 300e3):
        for scr in (0.0, 0.1, 0.5, 1.0):
            for rg in (1.0, 1.4, 1.8):
                z = impedance(w, base["Rs"], base["Q"], base["n"], base["Rct"], rg, base["Cins"],
                              max(enc, NO_ENC), 1e-9, scr, base["Rsp"])
                out["states"].append({"enc": enc, "crack": scr, "rough": rg,
                                      "mag": np.abs(z).tolist(), "phase_deg": np.degrees(np.angle(z)).tolist()})
    z0 = impedance(w, base["Rs"], base["Q"], base["n"], base["Rct"], 1.0, base["Cins"], NO_ENC, 1e-9, 0.0, base["Rsp"])
    out["day_one"] = {"mag": np.abs(z0).tolist(), "phase_deg": np.degrees(np.angle(z0)).tolist()}
    # the crack size that, with encapsulation 30 kOhm, brings |Z(1 kHz)| back to its day-one value
    ENC_C = 30e3
    w1 = np.array([2 * np.pi * 1000.0])
    target = np.abs(impedance(w1, base["Rs"], base["Q"], base["n"], base["Rct"], 1.0, base["Cins"], NO_ENC, 1e-9, 0.0, base["Rsp"]))[0]
    lo, hi = 0.0, 5.0
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        zm = np.abs(impedance(w1, base["Rs"], base["Q"], base["n"], base["Rct"], 1.0, base["Cins"], ENC_C, 1e-9, mid, base["Rsp"]))[0]
        lo, hi = (mid, hi) if zm > target else (lo, mid)
    s_eq = 0.5 * (lo + hi)
    assert 0.0 < s_eq < 4.99, "no crack up to 5 tip areas cancels this encapsulation"
    z_eq = impedance(np.array([2 * np.pi * 10.0, w1[0]]), base["Rs"], base["Q"], base["n"], base["Rct"], 1.0, base["Cins"], ENC_C, 1e-9, s_eq, base["Rsp"])
    z_d1 = impedance(np.array([2 * np.pi * 10.0, w1[0]]), base["Rs"], base["Q"], base["n"], base["Rct"], 1.0, base["Cins"], NO_ENC, 1e-9, 0.0, base["Rsp"])
    out["cancel"] = {"enc": ENC_C, "crack_that_cancels_at_1kHz": s_eq,
                     "mag_10Hz_day_one": float(abs(z_d1[0])), "mag_10Hz_cancelled": float(abs(z_eq[0])),
                     "mag_1kHz_day_one": float(abs(z_d1[1])), "mag_1kHz_cancelled": float(abs(z_eq[1]))}
    out["electrode"] = base
    (HERE / "runs" / "lab.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    c = out["cancel"]
    print(f"middle electrode, day one: |Z| {abs(z0[0]) / 1e3:.0f} kOhm at 10 Hz, {abs(z0[20]) / 1e3:.1f} kOhm at 1 kHz, {abs(z0[-1]) / 1e3:.1f} kOhm at 10 kHz")
    print(f"encapsulation {ENC_C / 1e3:.0f} kOhm is cancelled at 1 kHz by a crack of {s_eq:.3f} tip areas;")
    print(f"  at 10 Hz the same electrode reads {c['mag_10Hz_cancelled'] / 1e3:.0f} kOhm against {c['mag_10Hz_day_one'] / 1e3:.0f} kOhm on day one")


if __name__ == "__main__":
    if sys.argv[1] == "lab":
        lab()
    else:
        main_runs(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]))
