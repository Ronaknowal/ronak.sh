"""Pilot P5: a stimulus decoder (grating A or B) trained while the animal is calm and
used while it is aroused. Linear discriminant on counts with shrinkage.
Arms: raw counts; counts / population total (divisive normalisation by the peers);
raw counts with pupil, running and face columns added; trained on a mixed set of states
(the same number of training trials). Pilot seeds 41..43."""
import numpy as np
import world as W


def lda(Xtr, ytr, shrink=0.1):
    m0, m1 = Xtr[ytr == 0].mean(0), Xtr[ytr == 1].mean(0)
    S = np.cov(np.vstack([Xtr[ytr == 0] - m0, Xtr[ytr == 1] - m1]).T)
    S = (1 - shrink) * S + shrink * np.eye(len(S)) * np.trace(S) / len(S)
    w = np.linalg.solve(S, m1 - m0)
    b = -w @ (m0 + m1) / 2
    return w, b


def acc(w, b, X, y):
    return np.mean(((X @ w + b) > 0) == y)


for seed in [41, 42, 43]:
    rng = np.random.default_rng(seed)
    wd = W.make_world(rng, n_trials=1200, n_neurons=40, stim_sd=0.15)
    Y, s, a = wd["counts"], wd["stim"], wd["a"]
    calm, aroused = np.where(a < 0)[0], np.where(a >= 0)[0]
    ntr = len(calm) // 2
    tr_calm = calm[:ntr]
    test = aroused[len(aroused) // 2:]
    mixed_pool = np.concatenate([calm[:ntr], aroused[:len(aroused) // 2]])
    tr_mixed = rng.choice(mixed_pool, ntr, replace=False)
    beh = np.column_stack([wd["pupil"], wd["run"], wd["face"]])
    feats = {
        "raw counts": np.log1p(Y),
        "divided by population total": np.log1p(Y) - np.log1p(Y.sum(1, keepdims=True)),
        "raw + behaviour columns": np.column_stack([np.log1p(Y), beh]),
    }
    line = []
    for k, X in feats.items():
        w, b = lda(X[tr_calm], s[tr_calm])
        line.append(f"{k}: calm->aroused {acc(w, b, X[test], s[test]):.3f}, calm->calm {acc(w, b, X[calm[ntr:]], s[calm[ntr:]]):.3f}")
    X = feats["raw counts"]
    w, b = lda(X[tr_mixed], s[tr_mixed])
    line.append(f"raw counts trained on mixed states -> aroused {acc(w, b, X[test], s[test]):.3f}")
    print(f"seed {seed}: " + " | ".join(line))
