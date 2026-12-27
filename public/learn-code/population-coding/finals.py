"""Final runs for one seed: python finals.py 1900   (seeds 1900 to 1909).

Writes runs/seed_<seed>.json. Every setting below was fixed before the final seeds were run.
E1  count: even ring, nu 1, dt 0.25 s, own noise, N = 4 ... 256
E1h unequal peak rates: Rmax lognormal (SD of log 0.5), N = 32 and 128, one draw per seed
E2  coverage: N = 32, unevenness 0, 0.4, 0.8; eight fixed directions and a uniform lantern
E3  width and window: N = 16 and 64, dt 0.05 and 0.25 s, nu 0.5 ... 64
E4  shared noise: N = 16 ... 1024, own / mist / sway; correlations and shuffled trials at 0 deg
E5  mist on an uneven ring: N = 32, unevenness 0.8
E6  d' of the likelihood-ratio readout against turn * sqrt(J), N = 32
"""
import json, os, sys, time
import numpy as np
from world import (DEG, R0, RMAX, Ring, FittedLine, faces, density, vector_sum, err_deg, score, bias_deg, wrap)

seed = int(sys.argv[1])
TEST, PAST, DT = 20000, 2000, 0.25
ss = np.random.SeedSequence(seed).spawn(8)
t0 = time.process_time()
out = {"seed": seed}


def lantern(rng, m=TEST):
    return rng.uniform(-np.pi, np.pi, m)


def fitted(ring, rng, dt, past, noise="own"):
    xi = lantern(rng, past)
    fl = FittedLine().fit(ring.counts(xi, dt, rng, noise), xi, rng)
    return fl


# ------------------------------------------------------------------ E1
rng = np.random.default_rng(ss[0])
e1 = []
for N in (4, 8, 16, 32, 64, 128, 256):
    ring = Ring(faces(N))
    xi = lantern(rng)
    K = ring.counts(xi, DT, rng)
    f2000, f200 = fitted(ring, rng, DT, 2000), fitted(ring, rng, DT, 200)
    row = {"N": N, "bound": float(np.degrees(1 / np.sqrt(np.mean(ring.J(xi, DT))))),
           "ridge_2000": f2000.ridge, "ridge_200": f200.ridge, "arms": {
               "fixed guess": score(err_deg(np.zeros(TEST), xi)),
               "brightest meter": score(err_deg(ring.brightest(K, rng), xi)),
               "brightest meter, first of ties": score(err_deg(ring.brightest(K), xi)),
               "vector sum": score(err_deg(vector_sum(K, ring.phi, DT), xi)),
               "likelihood readout": score(err_deg(ring.likelihood(K, DT), xi)),
               "posterior mean": score(err_deg(ring.posterior_mean(K, DT), xi)),
               "fitted line, 2000 past trials": score(err_deg(f2000.predict(K), xi)),
               "fitted line, 200 past trials": score(err_deg(f200.predict(K), xi))}}
    e1.append(row)
out["E1"] = e1

# ------------------------------------------------------------------ E1h / E2h
rng = np.random.default_rng(ss[1])
e1h = []
for N in (32, 128):
    peaks = RMAX * np.exp(rng.normal(-0.5 ** 2 / 2, 0.5, N))
    ring = Ring(faces(N), peaks=peaks)
    xi = lantern(rng)
    K = ring.counts(xi, DT, rng)
    fl = fitted(ring, rng, DT, PAST)
    vs = vector_sum(K, ring.phi, DT)
    bins = np.minimum(7, ((xi + np.pi) // (np.pi / 4)).astype(int))
    centres = -np.pi + np.pi / 8 + np.arange(8) * np.pi / 4
    worst = max(abs(float(np.degrees(np.angle(np.mean(np.exp(1j * wrap(vs[bins == b] - xi[bins == b]))))))) for b in range(8))
    e1h.append({"N": N, "peaks_min": float(peaks.min()), "peaks_max": float(peaks.max()), "ridge": fl.ridge,
                "bound": float(np.degrees(1 / np.sqrt(np.mean(ring.J(xi, DT))))), "vector_sum_worst_bias": worst, "arms": {
                    "vector sum": score(err_deg(vs, xi)),
                    "vector sum on counts divided by own peak": score(err_deg(np.angle(((K - R0 * DT) / (peaks * DT)) @ np.exp(1j * ring.phi)), xi)),
                    "likelihood readout": score(err_deg(ring.likelihood(K, DT), xi)),
                    "fitted line, 2000 past trials": score(err_deg(fl.predict(K), xi))}})
out["E1h"] = e1h

# ------------------------------------------------------------------ E2
rng = np.random.default_rng(ss[2])
fixed_dirs = np.array([-135, -90, -45, 0, 45, 90, 135, 180]) * DEG
e2 = []
for u in (0.0, 0.4, 0.8):
    ring = Ring(faces(32, u))
    wts = 1.0 / density(ring.phi, u)
    fl = fitted(ring, rng, DT, PAST)
    xi = lantern(rng)
    K = ring.counts(xi, DT, rng)
    arms = {"vector sum": lambda K: vector_sum(K, ring.phi, DT),
            "vector sum with crowding weights": lambda K: vector_sum(K, ring.phi, DT, wts),
            "likelihood readout": lambda K: ring.likelihood(K, DT),
            "fitted line, 2000 past trials": lambda K: fl.predict(K),
            "brightest meter": lambda K: ring.brightest(K, rng)}
    row = {"unevenness": u, "ridge": fl.ridge, "uniform": {k: score(err_deg(f(K), xi)) for k, f in arms.items()}, "bias": {}}
    xf = np.repeat(fixed_dirs, 2500)
    Kf = ring.counts(xf, DT, rng)
    for k, f in arms.items():
        est = f(Kf)
        row["bias"][k] = [bias_deg(est[i * 2500:(i + 1) * 2500], fixed_dirs[i]) for i in range(8)]
    e2.append(row)
out["E2"] = e2

# ------------------------------------------------------------------ E3
rng = np.random.default_rng(ss[3])
e3 = []
for N in (16, 64):
    for dt in (0.05, 0.25):
        for nu in (0.5, 1, 2, 4, 8, 16, 32, 64):
            ring = Ring(faces(N), nu=nu)
            xi = lantern(rng)
            K = ring.counts(xi, dt, rng)
            s = score(err_deg(ring.likelihood(K, dt), xi))
            e3.append({"N": N, "dt": dt, "nu": nu, "bound": float(np.degrees(1 / np.sqrt(np.mean(ring.J(xi, dt))))), **s})
out["E3"] = e3

# ------------------------------------------------------------------ E4
rng = np.random.default_rng(ss[4])
e4 = []
for noise in ("own", "mist", "sway"):
    for N in (16, 64, 256, 1024):
        ring = Ring(faces(N))
        xi = lantern(rng)
        K, turn, gain = ring.counts(xi, DT, rng, noise, give=True)
        fl = fitted(ring, rng, DT, PAST, noise)
        lik = ring.likelihood(K, DT)
        arms = {"vector sum": score(err_deg(vector_sum(K, ring.phi, DT), xi)),
                "likelihood readout": score(err_deg(lik, xi)),
                "fitted line, 2000 past trials": score(err_deg(fl.predict(K), xi))}
        if noise == "sway":
            arms["likelihood told the sway (a limit)"] = score(err_deg(lik - turn, xi))
        if noise == "mist":
            arms["likelihood told the gain (a limit)"] = score(err_deg(ring.likelihood(K, DT, gain), xi))
        K0 = ring.counts(np.zeros(3000), DT, rng, noise)
        C = np.corrcoef(K0.T.astype(float))
        iu = np.triu_indices(N, 1)
        c = C[iu]
        c = c[np.isfinite(c)]
        # the same correlations from the model itself, without counting noise: the covariance of
        # the rates over the shared factor (Gauss-Hermite rule, 60 nodes, for the sway; exact for
        # the mist) plus the Poisson variance on the diagonal
        if noise == "own":
            c_model = 0.0
        else:
            lam0 = ring.rates(np.zeros(1))[0] * DT
            if noise == "sway":
                x, w = np.polynomial.hermite_e.hermegauss(60)
                w = w / w.sum()
                lam = ring.rates(x * 3 * DEG) * DT
                mu = w @ lam
                cov = (lam - mu).T @ ((lam - mu) * w[:, None]) + np.diag(mu)
            else:
                cov = (np.exp(0.3 ** 2) - 1) * np.outer(lam0, lam0) + np.diag(lam0)
            sd = np.sqrt(np.diag(cov))
            c_model = float(np.mean(np.abs((cov / np.outer(sd, sd))[iu])))
        sh = np.stack([rng.permutation(K0[:, i]) for i in range(N)], 1)
        e4.append({"noise": noise, "N": N, "ridge": fl.ridge, "arms": arms,
                   "corr_mean": float(np.mean(c)), "corr_abs_mean": float(np.mean(np.abs(c))), "corr_max": float(np.max(c)), "corr_abs_model": c_model,
                   "corr_abs_sampling": float(np.sqrt(2 / np.pi) / np.sqrt(3000 - 1)),
                   "at0_real": score(err_deg(ring.likelihood(K0, DT), np.zeros(3000))),
                   "at0_shuffled": score(err_deg(ring.likelihood(sh, DT), np.zeros(3000)))})
out["E4"] = e4

# ------------------------------------------------------------------ E5
rng = np.random.default_rng(ss[5])
e5 = []
ring = Ring(faces(32, 0.8))
wts = 1.0 / density(ring.phi, 0.8)
for noise in ("own", "mist"):
    xi = lantern(rng)
    K = ring.counts(xi, DT, rng, noise)
    fl = fitted(ring, rng, DT, PAST, noise)
    e5.append({"noise": noise, "ridge": fl.ridge, "arms": {
        "likelihood readout, gain 1": score(err_deg(ring.likelihood(K, DT), xi)),
        "likelihood readout, gain fitted": score(err_deg(ring.likelihood(K, DT, "fit"), xi)),
        "vector sum with crowding weights": score(err_deg(vector_sum(K, ring.phi, DT, wts), xi)),
        "fitted line, 2000 past trials": score(err_deg(fl.predict(K), xi))}})
out["E5"] = e5

# ------------------------------------------------------------------ E6
rng = np.random.default_rng(ss[6])
ring = Ring(faces(32))
J0 = float(ring.J(np.array([0.0]), DT)[0])
e6 = []
for turn in (1, 2, 5, 10, 20):
    fa = ring.rates(np.array([0.0]))[0] * DT
    fb = ring.rates(np.array([turn * DEG]))[0] * DT
    w = np.log(fb / fa)
    sa = rng.poisson(fa, (20000, 32)) @ w
    sb = rng.poisson(fb, (20000, 32)) @ w
    e6.append({"turn": turn, "simulated": float((sb.mean() - sa.mean()) / np.sqrt(0.5 * (sa.var() + sb.var()))),
               "predicted": float(turn * DEG * np.sqrt(J0))})
out["E6"] = e6
out["J_at_0_N32"] = J0

out["seconds"] = time.process_time() - t0
os.makedirs("runs", exist_ok=True)
with open(f"runs/seed_{seed}.json", "w", encoding="utf-8") as f:
    json.dump(out, f, indent=1)
print(f"seed {seed}: {out['seconds']:.1f} processor seconds")
