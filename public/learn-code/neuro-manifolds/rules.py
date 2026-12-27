"""PCA by the SVD, the rules that choose the kept count q_kept, and the rivals that keep no axes.

Rows of every matrix are time bins, columns are gauges. Only training rows choose anything.
"""
import numpy as np
from sklearn.decomposition import FactorAnalysis, PCA


def pca_fit(X):
    """Centre on the training mean, then SVD. Returns the mean, the axes (rows) and their variances."""
    mu = X.mean(0)
    _, s, Vt = np.linalg.svd(X - mu, full_matrices=False)
    return mu, Vt, s ** 2 / (len(X) - 1)


def recon(X, mu, Vt, q):
    """Project on the first q axes and rebuild in the original coordinates (q = 0 gives the mean)."""
    if q == 0:
        return np.broadcast_to(mu, X.shape).copy()
    V = Vt[:q]
    return mu + (X - mu) @ V.T @ V


def q_share(var, share):
    """The 80 % rule (share 0.8) and its 90 % twin: fewest axes holding that share of the variance."""
    return int(np.searchsorted(np.cumsum(var) / var.sum(), share) + 1)


def q_gap(var, jmax=30):
    """The largest gap: q at the largest ratio var_j / var_(j+1), j = 1 .. jmax."""
    j = min(jmax, len(var) - 1)
    return int(np.argmax(var[:j] / var[1:j + 1]) + 1)


def q_library(X):
    """The library's automatic choice (Minka's estimate)."""
    return int(PCA(n_components="mle", svd_solver="full").fit(X).n_components_)


def slide(rng, X):
    """Every gauge's series slid in time by its own random offset, with wrap-around."""
    return np.column_stack([np.roll(X[:, j], rng.integers(len(X))) for j in range(X.shape[1])])


def q_shuffle(rng, X, var, n_slides=20, pct=95):
    """The shuffle line: keep the leading axes whose variance beats the same axis of slid copies."""
    line = np.percentile([pca_fit(slide(rng, X))[2] for _ in range(n_slides)], pct, axis=0)
    above = var > line
    return (int(np.argmin(above)) if not above.all() else len(var)), line


def blocks(n, f):
    edges = np.linspace(0, n, f + 1).astype(int)
    return [np.arange(edges[i], edges[i + 1]) for i in range(f)]


def heldout_curve(Xtr, Xte, qmax, groups=4, seed=99):
    """Held-out gauges: predict each group of left-out gauges from the first q axes of the others.
    Axes and the linear map are fitted on Xtr; squared error is summed on Xte for q = 0 .. qmax."""
    N = Xtr.shape[1]
    order = np.random.default_rng(seed).permutation(N)
    err = np.zeros(qmax + 1)
    for g in np.array_split(order, groups):
        keep = np.setdiff1d(np.arange(N), g)
        mu, Vt, _ = pca_fit(Xtr[:, keep])
        for q in range(qmax + 1):
            A = np.c_[np.ones(len(Xtr)), (Xtr[:, keep] - mu) @ Vt[:q].T]
            B = np.c_[np.ones(len(Xte)), (Xte[:, keep] - mu) @ Vt[:q].T]
            W = np.linalg.lstsq(A, Xtr[:, g], rcond=None)[0]
            err[q] += np.sum((Xte[:, g] - B @ W) ** 2)
    return err


def q_heldout(X, qmax, folds=5):
    """Choose q by held-out gauges on contiguous time folds inside the training stretch."""
    tot = np.zeros(qmax + 1)
    for te in blocks(len(X), folds):
        tr = np.setdiff1d(np.arange(len(X)), te)
        tot += heldout_curve(X[tr], X[te], qmax)
    return int(np.argmin(tot))


def q_fa(X, qmax, folds=5):
    """Factor analysis scored by its likelihood on held-out contiguous time folds."""
    ll = np.zeros(qmax + 1)
    for te in blocks(len(X), folds):
        tr = np.setdiff1d(np.arange(len(X)), te)
        mu, var = X[tr].mean(0), X[tr].var(0) + 1e-9
        ll[0] += np.sum(-0.5 * (np.log(2 * np.pi * var) + (X[te] - mu) ** 2 / var))
        for q in range(1, qmax + 1):
            ll[q] += FactorAnalysis(n_components=q, random_state=0).fit(X[tr]).score(X[te]) * len(te)
    return int(np.argmax(ll))


def shrink(X, mu, Vt, var, noise):
    """Shrink each axis: every axis kept, weighted by max(0, 1 - noise / var_j)."""
    w = np.maximum(0.0, 1 - noise / var)
    return mu + ((X - mu) @ Vt.T * w) @ Vt, int((w > 0).sum())


def kernel(sd, drop_centre=False):
    h = int(np.ceil(4 * sd))
    t = np.arange(-h, h + 1)
    w = np.exp(-0.5 * (t / sd) ** 2)
    if drop_centre:
        w[h] = 0.0
    return w / w.sum(), h


def smooth(X, sd, drop_centre=False):
    """Gaussian kernel along time, each gauge alone (reflected at the ends)."""
    w, h = kernel(sd, drop_centre)
    return np.column_stack([np.convolve(np.pad(X[:, j], h, mode="reflect"), w, mode="valid")
                            for j in range(X.shape[1])])


SDS = (0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16)


def smooth_width(X):
    """Kernel SD (bins) that best predicts each bin from its neighbours with the bin itself left out."""
    errs = [np.mean((X - smooth(X, sd, drop_centre=True)) ** 2) for sd in SDS]
    return SDS[int(np.argmin(errs))], errs


# transforms: forward and back to clicks per bin
TRANSFORMS = {
    "raw": (lambda K: K, lambda Z: Z),
    "sqrt": (lambda K: np.sqrt(K + 3 / 8), lambda Z: np.maximum(Z, 0) ** 2 - 3 / 8),
}
