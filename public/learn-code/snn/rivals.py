"""The non-spiking rivals, on the same trials and the same 1 ms raster as the networks (scikit-learn).

count reader       logistic regression on each channel's spike count (equal by construction)
linear bins        logistic regression on the raster summed into bins of width bw ms
MLP on bins        one hidden layer of ReLU units on the same bins
coincidence table  for every pair of channels, the number of spike pairs closer than dt_c ms,
                   then logistic regression: told "spikes that come together matter", not which
"""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
import snnlib as L

C_LIST = (0.001, 0.01, 0.1, 1.0, 10.0, 100.0)


def counts(times):
    t = L.raster_times(times)
    return np.full(t.shape[:2], t.shape[2], float)


def binned(times, bw):
    t = L.raster_times(times)
    nb = int(np.ceil(L.T_MS / bw))
    n, C, K = t.shape
    X = np.zeros((n, C, nb))
    idx = np.minimum((t / bw).astype(int), nb - 1)
    for k in range(K):
        np.add.at(X, (np.arange(n)[:, None], np.arange(C)[None, :], idx[:, :, k]), 1)
    return X.reshape(n, -1)


def pair_table(times, dt_c):
    t = L.raster_times(times)
    n, C, K = t.shape
    iu = np.triu_indices(C, 1)
    out = np.zeros((n, len(iu[0])))
    for a in range(K):
        for b in range(K):
            out += np.abs(t[:, iu[0], a] - t[:, iu[1], b]) < dt_c
    return out


def logistic(Xtr, ytr, C):
    sc = StandardScaler().fit(Xtr)
    m = LogisticRegression(C=C, max_iter=3000).fit(sc.transform(Xtr), ytr)
    return lambda X: m.predict(sc.transform(X))


def mlp(Xtr, ytr, hidden, alpha, seed=0):
    sc = StandardScaler().fit(Xtr)
    m = MLPClassifier((hidden,), alpha=alpha, max_iter=300, random_state=seed).fit(sc.transform(Xtr), ytr)
    return lambda X: m.predict(sc.transform(X))


FEATURES = {"count reader": lambda t, s: counts(t), "linear bins": lambda t, s: binned(t, s["bw"]),
            "MLP on bins": lambda t, s: binned(t, s["bw"]), "coincidence table": lambda t, s: pair_table(t, s["dt_c"])}


def fit(arm, s, ttr, ytr, seed=0):
    X = FEATURES[arm](ttr, s)
    model = mlp(X, ytr, s["hidden"], s["alpha"], seed) if arm == "MLP on bins" else logistic(X, ytr, s["C"])
    return lambda t: model(FEATURES[arm](t, s))


GRID = {
    "count reader": [dict(C=c) for c in C_LIST],
    "linear bins": [dict(bw=bw, C=c) for bw in (1, 2, 5, 10) for c in C_LIST],
    "MLP on bins": [dict(bw=bw, hidden=h, alpha=a) for bw in (2, 5, 10) for h in (32, 64) for a in (1e-4, 1e-3, 1e-2, 1e-1)],
    "coincidence table": [dict(dt_c=w, C=c) for w in (1, 2, 3, 4, 5) for c in C_LIST],
}

# Choices that sat at a list end on the settings worlds (MLP: widest bins, most units, strongest
# decay; logistic arms: strongest regularisation) were searched one step further before any final run.
GRID_WIDE = {
    "count reader": [dict(C=1e-4)],
    "linear bins": [dict(bw=bw, C=1e-4) for bw in (1, 2, 5, 10)],
    "MLP on bins": [dict(bw=bw, hidden=h, alpha=a) for bw in (10, 20) for h in (64, 128) for a in (0.1, 1.0)
                    if not (bw == 10 and h == 64 and a == 0.1)],
    "coincidence table": [dict(dt_c=w, C=1e-4) for w in (1, 2, 3, 4, 5)],
}
