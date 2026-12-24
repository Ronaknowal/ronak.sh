"""Section 5: how well does one measurement alone tell raised from usual for new speakers? And how good is the pitch search?"""
import glob

import numpy as np
from read_answers import average_recall
from sklearn.linear_model import LogisticRegression
from splits import allocate, folds, read, scaled

if __name__ == "__main__":
    worlds = sorted(glob.glob("world-*.csv"))
    if not worlds:
        raise SystemExit("No world files here. Make one first: python voices.py 1001")
    scores, errors = {}, []
    for path in worlds:
        raw = np.loadtxt(path, delimiter=",", skiprows=1)
        errors.append(np.abs(raw[:, 6] - raw[:, 5]))                  # pitch found against pitch used, semitones
        names, both = read(path)
        rng = np.random.default_rng([int(path[6:-4]), 20])
        y = allocate(rng, names, "nothing")
        X = both[y, np.arange(len(y))]
        scored, own = np.ones(len(y), bool), np.zeros(len(y))
        for s in np.unique(names[:, 0]):                              # five usual clips per speaker: baseline only
            rows = np.flatnonzero(names[:, 0] == s)
            scored[rows[:5]] = False
            own[rows] = np.median(both[0, rows[:5], 0])
        fold = folds(rng, names, "speaker")
        for name, column in (("length", X[:, 5]), ("pitch in hertz", X[:, 0]), ("level", X[:, 2]), ("pitch from the own usual", X[:, 0] - own)):
            answer = np.zeros(len(y), int)
            for k in range(4):
                a, b = scored & (fold != k), fold == k
                answer[b] = scaled(LogisticRegression()).fit(column[a, None], y[a]).predict(column[b, None])
            scores.setdefault(name, []).append(average_recall(y[scored], answer[scored]))
    print(f"new speakers, mean of {len(worlds)} worlds")
    for name, values in scores.items():
        print(f"{name:26s} {np.mean(values):.2f}   (lowest {min(values):.2f}, highest {max(values):.2f})")
    e = np.concatenate(errors)
    print(f"pitch search, {len(e):,} clips: middle error {np.median(e):.2f} semitones; more than 1 off in {(e > 1).sum()}, more than 6 off in {(e > 6).sum()}")
