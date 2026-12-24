"""How far are the drawn digits from real ones?

python gap.py ranges       five widths of the ranges, first program, against the 50 looked-at digits
python gap.py apart        can a simple classifier tell drawn from real? both programs"""
import json
import os
import sys

import numpy as np
from sklearn.linear_model import LogisticRegressionCV
from sklearn.metrics import balanced_accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from draw import FIRST, SECOND, WAYS, many
from real import load, split

RANGES = {
    "no variation": dict(ways={d: w[:1] for d, w in WAYS.items()}, bend=0, lean=0, pen=(4, 4), width=(20, 20)),
    "narrow": dict(bend=.03, lean=.05, pen=(3.5, 4.5), width=(19, 22)),
    "middle": dict(),
    "wide": dict(bend=.12, lean=.4, pen=(2, 7), width=(12, 30)),
    "very wide": dict(bend=.3, lean=.9, pen=(1.5, 9), width=(8, 32))}


def nearest(x, y, asked):
    distance = ((asked[:, None].astype(int) - x[None])**2).sum(-1)
    return y[distance.argmin(1)], np.sqrt(distance.min(1))


def ranges(x, y, look):
    out = {}
    print("50 real digits, each named by the nearest of 500 drawn ones; five sets of drawings")
    for name, change in RANGES.items():
        right, far, wrong, sample = [], [], [], None
        for seed in range(1, 6):
            made, label = many(500, seed, FIRST | change)
            answer, distance = nearest(made, label, x[look])
            right.append(int((answer == y[look]).sum())); far.append(float(np.median(distance)))
            wrong.append(answer.tolist())
            sample = made[:50].tolist() if sample is None else sample
        out[name] = dict(right=right, answers=wrong, sample=sample)
        print(f"  {name:13} right names {right}   median distance {np.mean(far):.1f}")
    away = [nearest(np.delete(x[look], i, 0), np.delete(y[look], i), x[look][i:i + 1])[0][0] for i in range(50)]
    print(f"  the other 49 real digits: {int((np.array(away) == y[look]).sum())}")
    os.makedirs("runs", exist_ok=True)
    json.dump(dict(real=x[look].tolist(), labels=y[look].tolist(), ranges=out), open("runs/ranges.json", "w"))


def apart(x, y, rest):
    """500 real against 500 drawn, half to fit and half to ask, five repeats. 0.5 is guessing."""
    print("share told apart (balanced accuracy), lowest and highest of five repeats")
    for name, settings in (("first program", FIRST), ("second program", SECOND)):
        scores = {"all 64 counts": [], "total ink alone": []}
        for seed in range(5):
            rows = np.concatenate([np.random.default_rng(seed).permutation(rest[y[rest] == d])[:50] for d in range(10)])
            data = np.r_[x[rows], many(500, 40 + seed, settings)[0]]
            made = np.repeat([0, 1], 500)
            for what, columns in (("all 64 counts", data), ("total ink alone", data.sum(1, keepdims=True))):
                a, b, ya, yb = train_test_split(columns, made, test_size=.5, stratify=made, random_state=seed)
                fit = make_pipeline(StandardScaler(), LogisticRegressionCV(Cs=[.01, .1, 1], cv=5, max_iter=2000)).fit(a, ya)
                scores[what].append(balanced_accuracy_score(yb, fit.predict(b)))
        for what, v in scores.items():
            print(f"  {name:15} {what:16} {min(v):.2f} to {max(v):.2f}")


if __name__ == "__main__":
    x, y = load("tra")
    look, develop, few, rest = split(y)
    ranges(x, y, look) if sys.argv[1] == "ranges" else apart(x, y, rest)
