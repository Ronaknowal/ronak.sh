"""Pilot P1: how much of the trial-to-trial variation can each reading predict?
Held-out R2 of single-trial deviations from the stimulus mean (contiguous blocks).
Pilot seeds 1..3 only; finals will use other seeds."""
import sys
import numpy as np
import world as W

N = int(sys.argv[1]) if len(sys.argv) > 1 else 80
rel = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
seeds = [1, 2, 3]


def peers_r2(Y, stim, k=5):
    n, nn = Y.shape
    ss_res = 0.0
    ss_tot = 0.0
    for test in W.blocks(n, k):
        train = np.setdiff1d(np.arange(n), test)
        D = W.deviations(Y, stim, train)
        mu, sd = D[train].mean(0), D[train].std(0) + 1e-12
        Ds = (D - mu) / sd
        tr_in = train[: int(0.8 * len(train))]
        va_in = train[int(0.8 * len(train)):]
        for j in range(nn):
            X = np.delete(Ds, j, axis=1)
            y = D[:, j]
            errs = []
            for al in W.ALPHAS:
                w = W.ridge_fit(X[tr_in], y[tr_in], al)
                errs.append(((y[va_in] - X[va_in] @ w) ** 2).sum())
            al = W.ALPHAS[int(np.argmin(errs))]
            w = W.ridge_fit(X[train], y[train], al)
            ss_res += ((y[test] - X[test] @ w) ** 2).sum()
            ss_tot += (y[test] ** 2).sum()
    return 1 - ss_res / ss_tot


for seed in seeds:
    rng = np.random.default_rng(seed)
    w = W.make_world(rng, n_neurons=N, pupil_rel=rel)
    Y, stim = w["counts"], w["stim"]
    arms = {
        "trial average": lambda tr: None,
        "running split": lambda tr: w["run"][:, None],
        "pupil": lambda tr: w["pupil"][:, None],
        "behaviour (pupil+run+face)": lambda tr: np.column_stack([w["pupil"], w["run"], w["face"]]),
        "limit: true a,m,c": lambda tr: np.column_stack([w["a"], w["m"], w["c"]]),
        "limit: true a,m": lambda tr: np.column_stack([w["a"], w["m"]]),
    }
    out = {}
    for name, f in arms.items():
        out[name], _ = W.cv_r2(f, Y, stim)
    out["peers (other neurons)"] = peers_r2(Y, stim)
    # limit: the true expected count given stimulus and all hidden states (no fit)
    lam = w["lam_mean"]
    n = len(stim); ss_r = ss_t = 0.0
    for test in W.blocks(n):
        train = np.setdiff1d(np.arange(n), test)
        D = W.deviations(Y, stim, train); L = W.deviations(lam, stim, train)
        ss_r += ((D[test]-L[test])**2).sum(); ss_t += (D[test]**2).sum()
    out["limit: true expected count"] = 1 - ss_r/ss_t
    print(f"seed {seed} N {N} pupil_rel {rel}: " + "; ".join(f"{k} {v:.3f}" for k, v in out.items()))
