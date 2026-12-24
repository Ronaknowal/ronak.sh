"""Can anything except the sound itself name the kind? Rules that never look at the sound's pitch or rhythm."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import sets
from intervals import average_precision, by_home
from sounds import HOP, KINDS


def event_rows(d):
    """One row per event: kind, home, then level, length, start, clip level, clip peak, background by band."""
    rows = []
    for mel, events, home, (level, peak) in zip(d["mel"], d["events"], d["home"], d["loud"]):
        quiet = np.ones(len(mel), bool)
        for _, a, b, _ in events:
            quiet[int(a * 50):int((b + 0.5) * 50) + 1] = False
        if quiet.sum() < 20:
            continue
        ground = mel[quiet].astype(float).mean(0)
        for kind, a, b, db in events:
            rows.append([KINDS.index(kind), home, db, np.log(b - a), a, len(events), level, peak, peak - level, *ground])
    return np.array(rows)


model = lambda: make_pipeline(StandardScaler(), LogisticRegression(C=0.3, max_iter=3000))
train, test = sets.training(), sets.test()
a, b = event_rows(train), event_rows(test)
share = np.bincount(b[:, 0].astype(int)) / len(b)
print(f"{len(a)} training events, {len(b)} test events from {len(np.unique(b[:, 1]))} new homes; commonest kind {share.max():.2f}\n")
print("name the kind of one event from      right   95% range over homes")
for name, columns in {"level": [2], "length": [3], "start": [4], "number of sounds in the clip": [5], "clip level": [6], "clip peak": [7],
                      "clip peak minus clip level": [8], "all of these": list(range(2, 9)), "background, 64 bands": list(range(9, 73))}.items():
    right = model().fit(a[:, columns], a[:, 0]).predict(b[:, columns]) == b[:, 0]
    low, high = by_home(b[:, 1], lambda r: right[r].mean())
    print(f"{name:35s} {right.mean():6.2f}   {low:.2f} to {high:.2f}")

print("\naverage precision for each clip tag  " + " ".join(f"{k:>8s}" for k in KINDS))
print(f"{'guessing (share of clips)':36s} " + " ".join(f"{v:8.2f}" for v in test["tags"].mean(0)))
count = lambda d: np.array([[len(e)] for e in d["events"]], float)
for name, x, xt in (("counting the sounds", count(train), count(test)), ("clip level and clip peak", train["loud"], test["loud"])):
    ap = [average_precision(test["tags"][:, k], model().fit(x, train["tags"][:, k]).predict_proba(xt)[:, 1]) for k in range(6)]
    print(f"{name:36s} " + " ".join(f"{v:8.2f}" for v in ap))
