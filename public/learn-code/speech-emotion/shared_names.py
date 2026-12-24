"""Random clips: how many of a test clip's five nearest training clips share the name that goes with the setting?"""
import glob

import numpy as np
from sklearn.neighbors import KNeighborsClassifier

from splits import GROUPS, allocate, folds, read, scaled

if __name__ == "__main__":
    worlds = sorted(glob.glob("world-*.csv"))
    if not worlds:
        raise SystemExit("No world files here. Make one first: python voices.py 1001")
    print("goes with   shared, of 5   by a random draw")
    for i, cause in enumerate(GROUPS, start=1):
        g, near, luck = GROUPS[cause], [], []
        for path in worlds:
            names, both = read(path)
            rng = np.random.default_rng([int(path[6:-4]), i])      # the same clips and folds as splits.py
            y = allocate(rng, names, cause)
            X, fold = both[y, np.arange(len(y))], folds(rng, names, "clip")
            for k in range(4):
                a, b = np.flatnonzero(fold != k), np.flatnonzero(fold == k)
                scaler, model = scaled(KNeighborsClassifier(5)).fit(X[a], y[a])
                five = a[model.kneighbors(scaler.transform(X[b]))[1]]
                near.append((names[five][:, :, g] == names[b][:, None, g]).sum(axis=1))
                luck.append(5 * (names[a][None, :, g] == names[b][:, None, g]).mean(axis=1))
        print(f"{cause:9s} {np.concatenate(near).mean():14.2f} {np.concatenate(luck).mean():18.2f}")
