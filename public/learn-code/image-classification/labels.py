"""Plant wrong labels in the training set, then rank the pictures by how little a model believes their label."""
import numpy as np
from sklearn.model_selection import GroupKFold, cross_val_predict

from probe import probe
from shelf import WORK, load


def belief(f, y, objects, C):
    """The probability given to the stated label, by a probe that never saw another picture of the object."""
    p = cross_val_predict(probe(f[:50], np.arange(50) % 5, C), f, y, cv=GroupKFold(5), groups=objects, method="predict_proba")
    return p[np.arange(len(y)), y]


if __name__ == "__main__":
    from choices import C
    d, f = load("train-A"), np.load(WORK / "train-A-features.npy")
    print("80 of 1,600 labels made wrong, five times: how many are among the first 80 and the first 320 to look at?")
    for story in ("any kind, at random", "mugs with little handle, called tumbler"):
        first, more = [], []
        for seed in range(5):
            g, y = np.random.default_rng(seed), d["y"].copy()
            if story.startswith("any"):
                wrong = g.permutation(len(y))[:80]
                y[wrong] = (y[wrong] + g.integers(1, 5, 80)) % 5
            else:
                wrong = g.permutation(np.flatnonzero((y == 0) & (d["handle"] < 3)))[:80]
                y[wrong] = 1
            order = np.argsort(belief(f, y, d["object"], C))
            first.append(int(np.isin(order[:80], wrong).sum())); more.append(int(np.isin(order[:320], wrong).sum()))
        print(f"  {story:44} first 80: {first}   first 320: {more}   of {len(wrong)}")
