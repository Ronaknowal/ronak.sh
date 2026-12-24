"""A linear probe: logistic regression on frozen features. Its strength is chosen on validation pictures."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from shelf import WORK, load

STRENGTHS = [1e-4, 1e-3, 1e-2, 1e-1, 1.0]


def probe(f, y, C):
    return make_pipeline(StandardScaler(), LogisticRegression(C=C, max_iter=3000)).fit(f, y)


def choose(train_f, train_y, val_f, val_y):
    """The smallest C within one picture in 800 of the best counts as a tie: take the simpler model."""
    found = [probe(train_f, train_y, C).score(val_f, val_y) for C in STRENGTHS]
    return next(C for C, s in zip(STRENGTHS, found) if s >= max(found) - 1 / 800 - 1e-9), found


if __name__ == "__main__":
    full = (WORK / "train-A-features.npy").exists()
    if full:
        from features import load_features
        d = {n: (load_features(n), load(n)["y"]) for n in ["train-A", "validation"]}
        print("features: every picture")
    else:
        z = np.load("shelf-features.npz")
        d = {n: (z[n].astype("float32"), z[n + "-y"]) for n in ["train-A", "validation"]}
        print("features: the small file, two pictures of each object. The numbers in the lesson come from every picture.")
    C, found = choose(*d["train-A"], *d["validation"])
    for c, s in zip(STRENGTHS, found):
        print(f"C = {c:<7g} validation {s:.3f}" + ("   chosen" if c == C else ""))
