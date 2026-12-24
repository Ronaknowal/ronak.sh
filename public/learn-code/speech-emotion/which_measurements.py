"""Why does the sentence world drop most? The same clips and folds as splits.py, with and without length and pauses."""
import glob

import numpy as np
from read_answers import average_recall
from sklearn.neighbors import KNeighborsClassifier
from splits import GROUPS, allocate, folds, read, scaled

CHOICES = {"all seven": list(range(7)), "without length and pauses": [0, 1, 2, 3, 6]}


def five_nearest(X, y, fold, sentence):
    """The average recall, and how many of the five nearest clips share the test clip's sentence."""
    answer, shared = np.zeros(len(y), int), np.zeros(len(y))
    for k in range(4):
        a, b = np.flatnonzero(fold != k), np.flatnonzero(fold == k)
        scaler, model = scaled(KNeighborsClassifier(5)).fit(X[a], y[a])
        near = a[model.kneighbors(scaler.transform(X[b]))[1]]
        answer[b] = model.predict(scaler.transform(X[b]))
        shared[b] = (sentence[near] == sentence[b][:, None]).sum(axis=1)
    return average_recall(y, answer), shared.mean()


if __name__ == "__main__":
    worlds = sorted(glob.glob("world-*.csv"))
    if not worlds:
        raise SystemExit("No world files here. Make one first: python voices.py 1001")
    for title, columns in CHOICES.items():
        print(f"{title}\ngoes with   random clips   split on it    drop   lower in   nearest five sharing the sentence")
        for i, cause in enumerate(["nothing", *GROUPS]):
            scores = []
            for path in worlds:
                names, both = read(path)
                rng = np.random.default_rng([int(path[6:-4]), i])
                y = allocate(rng, names, cause)
                X = both[y, np.arange(len(y))][:, columns]
                fold = {split: folds(rng, names, split) for split in ["clip", *GROUPS]}
                random, shared = five_nearest(X, y, fold["clip"], names[:, 1])
                apart = np.nan if cause == "nothing" else five_nearest(X, y, fold[cause], names[:, 1])[0]
                scores.append([random, apart, shared])
            scores = np.array(scores)
            drop = scores[:, 0] - scores[:, 1]
            end = f"{'-':>14s} {'-':>7s} {'-':>10s}" if cause == "nothing" else (
                f"{scores[:, 1].mean():14.2f} {drop.mean():7.3f} {(drop > 0).sum():4d} of {len(drop):2d}")
            print(f"{cause:9s} {scores[:, 0].mean():14.2f} {end} {scores[:, 2].mean():12.1f}")
