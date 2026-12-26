"""One world of drawn signs and its descriptions, each a table with one row for every drawing.

Every description is treated alike: subtract the mean of the past drawings, scale to length 1.
Set MATCHING_CACHE to a folder to keep the tables between runs.
"""
import os

import numpy as np

from glyphs import make_glyphs, split_signs
from linear_map import fit_linear_map
from rivals import centre, stroke_features
from vote import unit

W, PAST = 20, 360                                         # writers; signs 0 to 359 are past signs
VALIDATION, TEST = np.arange(360, 440), np.arange(440, 600)
NAMES = ["raw pixels", "centred pixels", "stroke directions", "tilt undone", "linear map"]


def treat(table):
    table = np.asarray(table, np.float64)
    return unit(table - table[:PAST * W].mean(0))


def undo_tilt(strokes, ridge):
    """Make the usual cloud of a past sign equally wide in all directions. Nothing is dropped."""
    past = strokes[:PAST * W].astype(np.float64).reshape(PAST, W, -1)
    means = past.mean(1)
    moved = (past - means[:, None]).reshape(PAST * W, -1)
    spread = moved.T @ moved / (PAST * (W - 1))
    spread += ridge * np.trace(spread) / len(spread) * np.eye(len(spread))
    return (strokes - means.mean(0)) @ np.linalg.inv(np.linalg.cholesky(spread)).T


def tables(seed):
    folder = os.environ.get("MATCHING_CACHE")
    path = folder and os.path.join(folder, f"world-{seed}.npz")
    if path and os.path.exists(path):
        saved = np.load(path)
        return {n: saved[n].astype(np.float64) for n in saved.files}
    world = make_glyphs(seed)
    raw = world.flat()
    strokes = stroke_features(raw)
    fitted = fit_linear_map(world, split_signs(world)["train"])
    made = {"raw pixels": raw, "centred pixels": centre(raw), "stroke directions": strokes,
            "tilt undone": undo_tilt(strokes, fitted.ridge), "linear map": (strokes - fitted.middle) @ fitted.weights}
    made = {n: treat(t).astype(np.float32) for n, t in made.items()}
    if path:
        np.savez(path + ".part.npz", **made)
        os.replace(path + ".part.npz", path)
    return {n: t.astype(np.float64) for n, t in made.items()}


def width_and_gap(table):
    """Usual squared width of a past sign's cloud, and the squared width of the cloud of centres."""
    x = table[:PAST * W].reshape(PAST, W, -1)
    means = x.mean(1)
    width = ((x - means[:, None]) ** 2).sum() / (PAST * (W - 1))
    return width, ((means - means.mean(0)) ** 2).sum() / (PAST - 1) - width / W


def deal(rng, signs, N, counts, asked):
    """counts [N][J]: how many examples each form of each class puts on the card.
    -> rows and labels of the examples, class * J + form of each, rows and labels of the asked drawings."""
    J = len(counts[0])
    chosen = rng.choice(signs, N * J, replace=False).reshape(N, J)
    rows, labels, forms, questions, truth = [], [], [], [], []
    for n in range(N):
        for j in range(J):
            hands, k = rng.permutation(W), counts[n][j]
            rows += list(chosen[n, j] * W + hands[:k])
            labels += [n] * k
            forms += [n * J + j] * k
            questions += list(chosen[n, j] * W + hands[W - asked:])
            truth += [n] * asked
    return tuple(map(np.array, (rows, labels, forms, questions, truth)))
