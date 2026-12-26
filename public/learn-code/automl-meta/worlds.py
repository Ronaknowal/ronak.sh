"""Datasets for the data office, the 72 settings, and how one setting is scored."""
import warnings
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

warnings.filterwarnings("ignore")  # a few settings stop at the iteration limit

LOG_C = np.arange(-1, 3.01, 0.5)      # C = 0.1 ... 1000
LOG_GAMMA = np.arange(-2.5, 1.01, 0.5)  # gamma = 0.003 ... 10 times the library's scale
SETTINGS = np.array([(c, g) for c in LOG_C for g in LOG_GAMMA])
LIBRARY = int(np.where((SETTINGS == [0, 0]).all(1))[0][0])  # SVC(): C = 1, gamma = "scale"
GROUP = {"like": 41, "wavy": 42, "straight": 44}  # first number of every seed


def make_dataset(kind, number):
    """Training rows, 1,500 fresh rows for the final score, and a second sample from the same rule."""
    rng = np.random.default_rng([GROUP[kind], number])
    n = int(np.exp(rng.uniform(np.log(80), np.log(300))))
    if kind == "like":
        d = int(rng.integers(2, 11)); used = int(rng.integers(max(1, d // 3), d + 1)); smooth = 10 ** rng.uniform(-0.4, 0.8)
    elif kind == "wavy":
        d = used = int(rng.integers(2, 4)); smooth = 10 ** rng.uniform(-0.75, -0.45)
    else:  # a straight rule on 2 or 3 columns, hidden among many useless ones
        d = int(rng.integers(12, 31)); used = int(rng.integers(2, 4)); smooth = np.inf
    flipped = rng.uniform(0, 0.15)
    total = n + 1500 + n
    X = rng.normal(size=(total, d))
    if kind == "straight":
        height = X[:, :used] @ rng.normal(size=used)
    else:  # a random smooth rule: a sum of 200 waves
        waves = rng.normal(size=(used, 200)) / (smooth * np.sqrt(used)); shift = rng.uniform(0, 2 * np.pi, 200)
        height = np.cos(X[:, :used] @ waves + shift) @ rng.normal(size=200)
    y = (height > np.median(height)).astype(int)
    y ^= rng.random(total) < flipped
    cut = [slice(0, n), slice(n, n + 1500), slice(n + 1500, None)]
    return [(X[c], y[c]) for c in cut], [n, d, used, smooth, flipped]


def score_settings(X, y, X_fresh, y_fresh, seed):
    """Cross-validated error and error on fresh rows, for all 72 settings."""
    folds = min(5, np.bincount(y).min())
    cv, fresh = np.zeros(len(SETTINGS)), np.zeros(len(SETTINGS))
    splits = StratifiedKFold(folds, shuffle=True, random_state=seed).split(X, y)
    jobs = [(X[a], y[a], X[b], y[b], False) for a, b in splits] + [(X, y, X_fresh, y_fresh, True)]
    for A, ya, B, yb, final in jobs:
        scaler = StandardScaler().fit(A)
        A, B = scaler.transform(A), scaler.transform(B)
        scale = 1 / (A.shape[1] * A.var())  # what the library calls gamma = "scale"
        near = np.maximum((A ** 2).sum(1)[:, None] + (A ** 2).sum(1) - 2 * A @ A.T, 0)
        far = np.maximum((B ** 2).sum(1)[:, None] + (A ** 2).sum(1) - 2 * B @ A.T, 0)
        for j, (c, g) in enumerate(SETTINGS):
            model = SVC(C=10 ** c, kernel="precomputed", max_iter=20000).fit(np.exp(-scale * 10 ** g * near), ya)
            error = (model.predict(np.exp(-scale * 10 ** g * far)) != yb).mean()
            if final: fresh[j] = error
            else: cv[j] += error * len(yb) / len(y)
    return cv, fresh


def cheap_look(X, y, seed):
    """Errors of five quick models, then rows, columns, share outside the largest class, classes."""
    folds = StratifiedKFold(min(5, np.bincount(y).min()), shuffle=True, random_state=seed)
    quick = [KNeighborsClassifier(1), LogisticRegression(max_iter=300), DecisionTreeClassifier(max_depth=1, random_state=0), GaussianNB(), DecisionTreeClassifier(random_state=0)]
    errors = [1 - cross_val_score(make_pipeline(StandardScaler(), m), X, y, cv=folds).mean() for m in quick]
    share = np.bincount(y) / len(y)
    return np.array(errors + [np.log(len(y)), np.log(X.shape[1]), 1 - share.max(), len(share)])
