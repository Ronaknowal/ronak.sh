"""Six yes/no models on numbers that forget when things happened."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import sets
from intervals import average_precision
from sounds import KINDS


def summary(mel, full):
    mel = mel.astype(np.float32)
    mean = mel.mean(1)
    if not full:
        return mean                                                        # 64 numbers a clip
    change = np.abs(np.diff(mel, axis=1)).mean(1)
    return np.concatenate([mean, mel.std(1), np.percentile(mel, 95, axis=1), change], 1)      # 256 numbers a clip


train, test = sets.training(), sets.test()
print(f"{len(train['mel'])} training clips from 40 homes, {len(test['mel'])} test clips from {len(set(test['home']))} new homes")
print("average precision, test homes        " + " ".join(f"{k:>8s}" for k in KINDS) + "   rising or falling?")
print(f"{'guessing (share of clips)':36s} " + " ".join(f"{v:8.2f}" for v in test["tags"].mean(0)) + "       0.50")
one = test["tags"][:, 3] != test["tags"][:, 4]                                # clips with exactly one of the two chimes
for name, full in (("mean of each band", False), ("+ spread, loudest, change", True)):
    x, xt = summary(train["mel"], full), summary(test["mel"], full)
    p = np.stack([make_pipeline(StandardScaler(), LogisticRegression(C=0.03, max_iter=3000)).fit(x, train["tags"][:, k]).predict_proba(xt)[:, 1]
                  for k in range(6)], 1)
    lean, up = (p[:, 3] - p[:, 4])[one], test["tags"][one, 3] > 0
    pairs = lean[up][:, None] - lean[~up][None]
    right = (pairs > 0).mean() + (pairs == 0).mean() / 2                       # share of rising/falling pairs put in the right order
    print(f"{name:36s} " + " ".join(f"{average_precision(test['tags'][:, k], p[:, k]):8.2f}" for k in range(6)) + f"       {right:.2f}")
