"""Non-spiking rivals on the same trials (scikit-learn, one thread).
count reader     logistic regression on each channel's spike count (equal by construction)
bins (linear)    logistic regression on the raster summed into bins of width bw ms
bins (MLP)       a one-hidden-layer ReLU network on the same bins
coincidence table logistic regression on, for every pair of channels, the number of spike pairs
                  closer than w ms (the hand-made feature: 'together matters', not which channels)
"""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
import snnlib as L


def counts(times):
    return np.full(times.shape[:2], times.shape[2], float)


def binned(times, bw, T=L.T_MS):
    nb = int(np.ceil(T / bw))
    n, C, K = times.shape
    X = np.zeros((n, C, nb))
    idx = np.minimum((times / bw).astype(int), nb - 1)
    for k in range(K):
        np.add.at(X, (np.arange(n)[:, None], np.arange(C)[None, :], idx[:, :, k]), 1)
    return X.reshape(n, -1)


def pair_table(times, w):
    n, C, K = times.shape
    iu = np.triu_indices(C, 1)
    out = np.zeros((n, len(iu[0])))
    for a in range(K):
        for b in range(K):
            d = np.abs(times[:, iu[0], a] - times[:, iu[1], b])
            out += d < w
    return out


def fit_logistic(Xtr, ytr, Xv, yv, Cs=(0.001, 0.01, 0.1, 1, 10, 100)):
    sc = StandardScaler().fit(Xtr)
    best = None
    for c in Cs:
        m = LogisticRegression(C=c, max_iter=2000).fit(sc.transform(Xtr), ytr)
        a = m.score(sc.transform(Xv), yv)
        if best is None or a > best[0]:
            best = (a, c, m)
    return best[0], best[1], (lambda X, m=best[2]: m.predict(sc.transform(X)))


def fit_mlp(Xtr, ytr, Xv, yv, H=32, alphas=(1e-4, 1e-3, 1e-2, 1e-1), seed=0):
    sc = StandardScaler().fit(Xtr)
    best = None
    for al in alphas:
        m = MLPClassifier((H,), alpha=al, max_iter=300, early_stopping=False, random_state=seed).fit(sc.transform(Xtr), ytr)
        a = m.score(sc.transform(Xv), yv)
        if best is None or a > best[0]:
            best = (a, al, m)
    return best[0], best[1], (lambda X, m=best[2]: m.predict(sc.transform(X)))
