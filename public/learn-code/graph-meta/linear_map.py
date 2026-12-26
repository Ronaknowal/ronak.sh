"""A simple method that learns from the past signs without a network and without training steps.

Stroke directions give 200 numbers per drawing (rivals.py). This program learns from the past
signs which mixtures of those numbers tell signs apart, although different writers draw them. It
is linear discriminant analysis, a closed-form calculation:

    1. W = how much drawings of the SAME sign differ from their sign's mean, averaged over signs.
    2. Undo that variation: solve against W + ridge * (mean of W's diagonal) * I.
    3. Keep the 40 directions in which the means of the past signs then differ most.

A drawing becomes 40 numbers, scaled to length 1; the nearest class mean answers.

    past    = split_signs(world)["train"]
    fitted  = fit_linear_map(world, past, writers=range(20))      # sees nothing but these drawings
    columns = fitted(world.flat())
    exact_one_shot(columns, test_signs, writers, ways=[5, 20])

The ridge is chosen by holding out the last 4 past SCRIPTS and scoring exact 5-way and 20-way
exams on them. The map is then fitted again on all past signs. With fewer than 8 past scripts, or
if you pass `ridge`, there is no choice: the ridge is 0.1, or yours. `past_signs` may be any set of signs, and `describe` any function from pictures
[B, 400] to columns [B, C]: raw pixels are `lambda pictures: pictures`. Needs only NumPy.
Print it beside the description itself, which learns nothing.
"""
from dataclasses import dataclass
from typing import Callable

import numpy as np

from exact import exact_one_shot
from rivals import stroke_features

NUMBERS = 40
RIDGES = (0.01, 0.03, 0.1, 0.3, 1.0, 3.0, 10.0, 30.0)     # pixels want large ones, stroke directions about 0.1
HELD_OUT_SCRIPTS = 4
FEWEST_SCRIPTS = 8              # with fewer past scripts there is too little to choose on:
FIXED_RIDGE = 0.1               # then this ridge is used without a choice, and `held_out` stays empty


def discriminant(features, numbers=NUMBERS, ridge=0.1):
    """features [signs, drawings, columns] -> (mean [columns], map [columns, numbers]).

    S signs differ in at most S - 1 directions, so a small past set gives fewer numbers.
    """
    features = np.asarray(features, np.float64)
    signs, drawings, columns = features.shape
    if signs < 2 or drawings < 2:
        raise ValueError("need two signs and two drawings of each")
    if not 0 < numbers <= columns or not ridge > 0:
        raise ValueError("numbers must lie between 1 and the number of columns, ridge above 0")
    means = features.mean(1)
    middle = means.mean(0)
    within = (features - means[:, None]).reshape(-1, columns)
    W = within.T @ within / (signs * (drawings - 1))
    W += ridge * np.trace(W) / columns * np.eye(columns)
    between = (means - middle).T @ (means - middle) / (signs - 1)
    # W = L L'. In the coordinates L^-1 x the variation within signs is the same in all directions.
    undo = np.linalg.inv(np.linalg.cholesky(W))
    size, direction = np.linalg.eigh(undo @ between @ undo.T)
    best = np.argsort(-size)[:min(numbers, signs - 1)]
    return middle, undo.T @ direction[:, best]


def _unit(table):
    return table / np.maximum(np.linalg.norm(table, axis=-1, keepdims=True), 1e-12)


@dataclass(frozen=True)
class LinearMap:
    middle: np.ndarray          # [columns] mean of the past signs' means
    weights: np.ndarray         # [columns, numbers]
    ridge: float
    held_out: dict              # ridge -> mean of the exact scores while choosing; empty if nothing was chosen
    describe: Callable

    def __call__(self, pictures):
        """pictures [B, 400] or [B, 20, 20], ink from 0 to 1 -> float32 [B, numbers], each row of length 1."""
        columns = self.describe(np.asarray(pictures).reshape(-1, 400)).astype(np.float64)
        return _unit((columns - self.middle) @ self.weights).astype(np.float32)


def fit_linear_map(world, past_signs, writers=None, numbers=NUMBERS, ridge=None, ridges=RIDGES, describe=stroke_features):
    """Learn the map from the drawings of `past_signs` by `writers` (default all).

    No other drawing of the world is read, neither for the map nor for the choice of the ridge.
    """
    past = np.unique(np.asarray(past_signs))
    if len(past) != len(np.asarray(past_signs).ravel()):
        raise ValueError("past_signs must be a list without repeats")
    writers = np.arange(world.images.shape[1]) if writers is None else np.asarray(list(writers))
    drawn = world.images[past][:, writers].reshape(-1, 400).astype(np.float32) / 255
    columns = describe(drawn).reshape(len(past), len(writers), -1)
    held_out, scripts = {}, np.unique(world.script[past])
    if ridge is None and len(scripts) < FEWEST_SCRIPTS:
        ridge = FIXED_RIDGE
    if ridge is None:
        aside = np.isin(world.script[past], scripts[-HELD_OUT_SCRIPTS:])
        ways = sorted({min(5, aside.sum()), min(20, aside.sum())})
        for candidate in ridges:
            middle, weights = discriminant(columns[~aside], numbers, candidate)
            table = _unit((columns[aside].astype(np.float64) - middle) @ weights).reshape(-1, weights.shape[1])
            score, _ = exact_one_shot(table, np.arange(aside.sum()), len(writers), ways)
            held_out[candidate] = float(score.mean())
        ridge = max(held_out, key=held_out.get)
    middle, weights = discriminant(columns, numbers, ridge)
    return LinearMap(middle, weights, ridge, held_out, describe)


if __name__ == "__main__":
    import sys
    from glyphs import make_glyphs, split_signs
    for seed in map(int, sys.argv[1:] or ["0"]):
        world = make_glyphs(seed)                               # 30 scripts x 20 signs x 20 writers
        parts = split_signs(world)
        fitted = fit_linear_map(world, parts["train"])
        plain, mapped = stroke_features(world.flat()), fitted(world.flat())
        print(f"world {seed}: ridge {fitted.ridge}, held-out past scripts "
              + " ".join(f"{r}:{s:.4f}" for r, s in fitted.held_out.items()))
        for name in ("val", "test"):
            for title, table in (("stroke directions", plain), ("with the linear map", mapped)):
                five, twenty = exact_one_shot(table, parts[name], 20, [5, 20])[0]
                print(f"  {name:4s} {title:20s} 5-way {five:.4f}  20-way {twenty:.4f}", flush=True)
