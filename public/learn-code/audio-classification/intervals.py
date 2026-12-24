"""Intervals that treat the home, not the clip, as the unit."""
import numpy as np


def average_precision(y, score):
    """Average precision. Equal scores are handled together."""
    y, score = np.asarray(y, float).ravel(), np.asarray(score, float).ravel()
    order = np.argsort(-score, kind="stable")
    y, score = y[order], score[order]
    last = np.r_[np.where(np.diff(score))[0], len(y) - 1]
    hit = np.cumsum(y)[last]
    return float(np.sum(np.diff(np.r_[0, hit]) * hit / (last + 1)) / y.sum()) if y.sum() else float("nan")


def by_home(home, measure, repeats=1000, seed=0):
    """95% range of measure(rows) when whole homes are drawn again with replacement."""
    rng, homes = np.random.default_rng(seed), np.unique(home)
    rows = {h: np.where(home == h)[0] for h in homes}
    got = [measure(np.concatenate([rows[h] for h in rng.choice(homes, len(homes))])) for _ in range(repeats)]
    return np.nanpercentile(got, [2.5, 97.5])
