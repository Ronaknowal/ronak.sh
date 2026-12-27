"""Ways to choose the number of kept coordinates k, and the rivals that keep none. Pilot code."""
import numpy as np
from sklearn.decomposition import FactorAnalysis, PCA


def pca_fit(X):
    mu = X.mean(0)
    U, s, Vt = np.linalg.svd(X - mu, full_matrices=False)
    ev = s ** 2 / (len(X) - 1)
    return mu, Vt, ev


def recon(X, mu, Vt, k):
    if k == 0:
        return np.broadcast_to(mu, X.shape).copy()
    V = Vt[:k]
    return mu + (X - mu) @ V.T @ V


def k_share(ev, share):
    c = np.cumsum(ev) / ev.sum()
    return int(np.searchsorted(c, share) + 1)


def k_shuffle(rng, X, ev, n_sh=20, q=95):
    """Parallel analysis: circularly shift each gauge's series by its own random offset."""
    n, N = X.shape
    sh = np.empty((n_sh, N))
    for r in range(n_sh):
        Z = np.empty_like(X)
        for j in range(N):
            Z[:, j] = np.roll(X[:, j], rng.integers(n))
        sh[r] = pca_fit(Z)[2]
    line = np.percentile(sh, q, axis=0)
    above = ev > line
    return int(np.argmin(above)) if not above.all() else N


def blocks(n, f):
    edges = np.linspace(0, n, f + 1).astype(int)
    return [np.arange(edges[i], edges[i + 1]) for i in range(f)]


def k_fa_cv(X, kmax, folds=5):
    n = len(X)
    ll = np.zeros(kmax + 1)
    for te in blocks(n, folds):
        tr = np.setdiff1d(np.arange(n), te)
        for k in range(kmax + 1):
            if k == 0:
                mu = X[tr].mean(0); var = X[tr].var(0) + 1e-9
                ll[k] += np.sum(-0.5 * (np.log(2 * np.pi * var) + (X[te] - mu) ** 2 / var))
            else:
                fa = FactorAnalysis(n_components=k, random_state=0).fit(X[tr])
                ll[k] += fa.score(X[te]) * len(te)
    return int(np.argmax(ll)), ll


def cosmooth_curve(Xtr, Xte, kmax, gfolds=4, rng=None):
    """Predict held-out gauges from k PCA scores of the held-in gauges (fit on train, score on test).
    Returns squared error on the test counts for k = 0..kmax (summed over held-out gauges)."""
    N = Xtr.shape[1]
    idx = np.arange(N) if rng is None else rng.permutation(N)
    err = np.zeros(kmax + 1)
    for g in np.array_split(idx, gfolds):
        hin = np.setdiff1d(np.arange(N), g)
        mu, Vt, _ = pca_fit(Xtr[:, hin])
        for k in range(kmax + 1):
            Ztr = (Xtr[:, hin] - mu) @ Vt[:k].T
            Zte = (Xte[:, hin] - mu) @ Vt[:k].T
            A = np.c_[np.ones(len(Ztr)), Ztr]; B = np.c_[np.ones(len(Zte)), Zte]
            W = np.linalg.lstsq(A, Xtr[:, g], rcond=None)[0]
            err[k] += np.sum((Xte[:, g] - B @ W) ** 2)
    return err


def k_cosmooth(X, kmax, folds=5, rng=None):
    """Choose k by co-smoothing inside the training stretch (contiguous time folds)."""
    n = len(X)
    tot = np.zeros(kmax + 1)
    for te in blocks(n, folds):
        tr = np.setdiff1d(np.arange(n), te)
        tot += cosmooth_curve(X[tr], X[te], kmax, rng=rng)
    return int(np.argmin(tot)), tot


def k_minka(X):
    return int(PCA(n_components="mle", svd_solver="full").fit(X).n_components_)


def gauss_smooth(X, sd):
    if sd <= 0:
        return X.copy()
    h = int(np.ceil(4 * sd))
    t = np.arange(-h, h + 1)
    w = np.exp(-0.5 * (t / sd) ** 2); w /= w.sum()
    out = np.empty_like(X)
    for j in range(X.shape[1]):
        out[:, j] = np.convolve(np.pad(X[:, j], h, mode="reflect"), w, mode="valid")
    return out


def smooth_cv(X, sds=(0, 0.5, 1, 1.5, 2, 3, 4, 6, 8)):
    """Choose the kernel width by leaving the centre bin out (Poisson noise is independent across bins)."""
    best = None
    for sd in sds:
        if sd == 0:
            e = np.inf  # the centre bin alone cannot predict itself when left out
            S = None
        else:
            h = int(np.ceil(4 * sd)); t = np.arange(-h, h + 1)
            w = np.exp(-0.5 * (t / sd) ** 2); w[h] = 0; w /= w.sum()
            S = np.empty_like(X)
            for j in range(X.shape[1]):
                S[:, j] = np.convolve(np.pad(X[:, j], h, mode="reflect"), w, mode="valid")
            e = np.mean((X - S) ** 2)
        if best is None or e < best[0]:
            best = (e, sd)
    return best[1]
