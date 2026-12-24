"""A made-up kitchen whose truth we know. Used by the other programs."""
import json
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression

HERE = Path(__file__).parent
PLAN = json.loads((HERE / "plan.json").read_text(encoding="utf-8"))
SEEDS = range(7000, 7020)
GOOD, BAD = 0.35, 1.0  # noise of a reading in good and in bad conditions


def make_clips(rng, count, fault_share, picture_noise=GOOD, sound_noise=GOOD):
    """Handle and water are 0 or 1. The two readings are the truth plus noise."""
    handle = rng.integers(0, 2, count)
    fault = (rng.random(count) < fault_share).astype(int)
    water = handle ^ fault  # a fault is a clip where the two differ
    picture = handle + rng.normal(0, picture_noise, count)
    sound = water + rng.normal(0, sound_noise, count)
    return {"handle": handle, "water": water, "fault": fault, "picture": picture, "sound": sound}


COLUMNS = {
    "sound only": lambda v, a: np.c_[a],
    "picture only": lambda v, a: np.c_[v],
    "both, added": lambda v, a: np.c_[v, a],
    "both, with product": lambda v, a: np.c_[v, a, v * a],
}


class Model:
    """Logistic regression on the chosen columns."""

    def __init__(self, kind, clips, question):
        self.columns = COLUMNS[kind]
        self.fit = LogisticRegression(C=100, max_iter=2000).fit(
            self.columns(clips["picture"], clips["sound"]), clips[question])

    def score(self, picture, sound):
        return self.fit.decision_function(self.columns(picture, sound))

    def answer(self, picture, sound):
        return (self.score(picture, sound) > 0).astype(int)


def commonest(train_answers, count):
    """The baseline that always gives the commonest training answer."""
    return np.full(count, int(np.mean(train_answers) > 0.5))


def line(name, rows, places=3):
    """Mean, lowest and highest over the draws."""
    rows = np.asarray(rows, dtype=float)
    return f"{name:34s} {rows.mean():.{places}f}   {rows.min():.{places}f} to {rows.max():.{places}f}"
