"""Four worlds by four splits. Reads world-*.csv, saves every answer in split-answers.csv."""
import csv
import glob

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

GROUPS = {"speaker": 0, "sentence": 1, "room": 2}


def read(path):
    """Names (speaker, sentence, room) of each clip, and its measurements for setting 0 and setting 1."""
    rows = np.loadtxt(path, delimiter=",", skiprows=1)
    return rows[::2, 1:4].astype(int), np.stack([rows[::2, 6:], rows[1::2, 6:]])


def allocate(rng, names, cause):
    """Which setting each clip gets: a toss, or 90% / 10% by the name of its speaker, sentence or room."""
    if cause == "nothing":
        share = np.full(len(names), 0.5)
    else:
        name = names[:, GROUPS[cause]]
        count = name.max() + 1
        share = np.where((rng.permutation(count) < count // 2)[name], 0.9, 0.1)
    return (rng.random(len(names)) < share).astype(int)


def folds(rng, names, split):
    """Fold 0 to 3 for each clip. Whole speakers, sentences or rooms stay together."""
    name = np.arange(len(names)) if split == "clip" else names[:, GROUPS[split]]
    fold = np.empty(len(names), int)
    for k, part in enumerate(np.array_split(rng.permutation(np.unique(name)), 4)):
        fold[np.isin(name, part)] = k
    return fold


def by_name(train, y, test):
    """A rule that sees only a name: the commonest setting of that name in training."""
    overall = int(y.mean() > 0.5)
    return np.array([int(y[train == n].mean() > 0.5) if (train == n).any() else overall for n in test])


def scaled(model):
    return make_pipeline(StandardScaler(), model)


def answers(X, y, names, fold, method):
    out = np.zeros(len(y), int)
    for k in range(4):
        a, b = fold != k, fold == k
        if method == "commonest":
            out[b] = int(y[a].mean() > 0.5)
        elif method in GROUPS:
            out[b] = by_name(names[a, GROUPS[method]], y[a], names[b, GROUPS[method]])
        else:
            columns = {"level": [2], "length": [5]}.get(method, list(range(7)))
            model = KNeighborsClassifier(5) if method == "nearest five" else LogisticRegression()
            out[b] = scaled(model).fit(X[a][:, columns], y[a]).predict(X[b][:, columns])
    return out


if __name__ == "__main__":
    worlds = sorted(glob.glob("world-*.csv"))
    if not worlds:
        raise SystemExit("No world files here. Make one first: python voices.py 1001")
    with open("split-answers.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["world", "goes_with", "split", "method", "true", "answer"])
        for path in worlds:
            seed = int(path[6:-4])
            names, both = read(path)
            for i, cause in enumerate(["nothing", *GROUPS]):
                rng = np.random.default_rng([seed, i])
                y = allocate(rng, names, cause)
                X = both[y, np.arange(len(y))]
                for split in ["clip", *GROUPS]:
                    fold = folds(rng, names, split)
                    for method in ["nearest five", "logistic", "level", "length", "commonest", "speaker", "sentence", "room"]:
                        got = answers(X, y, names, fold, method)
                        out.writerow([seed, cause, split, method, "".join(map(str, y)), "".join(map(str, got))])
            print("scored", path, flush=True)
