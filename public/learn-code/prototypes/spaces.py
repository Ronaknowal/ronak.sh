"""One world of drawn signs and its descriptions, each a table with one row for every drawing.

Every description is treated alike: subtract the mean of the past drawings, scale to length 1.
Set PROTOTYPES_CACHE to a folder to keep the tables between runs.
"""
import os

import numpy as np

from glyphs import make_glyphs, split_signs
from linear_map import fit_linear_map
from rivals import centre, stroke_features
from rules import unit

W = 20                                                    # writers, so drawings of each sign
PAST = 360                                                # signs 0 to 359; row = sign * W + writer
NAMES = ["raw pixels", "centred pixels", "stroke directions", "untrained encoder", "tilt undone", "linear map"]


def treat(table):
    table = np.asarray(table, np.float64)
    return unit(table - table[:PAST * W].mean(0))


def undo_tilt(strokes, ridge):
    """Make the average cloud of a past sign equally wide in all directions. Nothing is dropped."""
    past = strokes[:PAST * W].astype(np.float64).reshape(PAST, W, -1)
    means = past.mean(1)
    moved = (past - means[:, None]).reshape(PAST * W, -1)
    spread = moved.T @ moved / (PAST * (W - 1))
    spread += ridge * np.trace(spread) / len(spread) * np.eye(len(spread))
    return (strokes - means.mean(0)) @ np.linalg.inv(np.linalg.cholesky(spread)).T


def make_tables(seed):
    import torch
    torch.set_num_threads(1)
    from net import feats, make_encoder
    world = make_glyphs(seed)
    raw = world.flat()
    strokes = stroke_features(raw)
    fitted = fit_linear_map(world, split_signs(world)["train"])
    return {"raw pixels": raw, "centred pixels": centre(raw), "stroke directions": strokes,
            "untrained encoder": feats(make_encoder(seed), raw), "tilt undone": undo_tilt(strokes, fitted.ridge),
            "linear map": (strokes - fitted.middle) @ fitted.weights}, fitted


def tables(seed):
    folder = os.environ.get("PROTOTYPES_CACHE")
    path = folder and os.path.join(folder, f"world-{seed}.npz")
    if path and os.path.exists(path):
        saved = np.load(path)
        return {n: saved[n] for n in NAMES}
    made, _ = make_tables(seed)
    if path:
        np.savez(path + ".part.npz", **{n: t.astype(np.float32) for n, t in made.items()})
        os.replace(path + ".part.npz", path)
    return made


def width_and_gap(table, signs=np.arange(PAST)):
    """Usual squared width of a sign's cloud (d sigma^2), and the same for the centres of the signs."""
    x = table.reshape(-1, W, table.shape[1])[signs]
    means = x.mean(1)
    width = ((x - means[:, None]) ** 2).sum() / (len(signs) * (W - 1))
    between = ((means - means.mean(0)) ** 2).sum() / (len(signs) - 1) - width / W
    return width, between


def along_the_line(table, signs):
    """For each pair of signs: spread of the drawings along the line that joins the two averages,
    divided by the distance between the averages. Returns the mean over all pairs."""
    x = table.reshape(-1, W, table.shape[1])[signs]
    means = x.mean(1)
    moved = x - means[:, None]
    values = []
    for i in range(len(signs)):
        for j in range(i):
            line = means[i] - means[j]
            gap = np.linalg.norm(line)
            along = np.concatenate([moved[i] @ line, moved[j] @ line]) / gap
            values.append(np.sqrt((along ** 2).sum() / (2 * (W - 1))) / gap)
    return float(np.mean(values))


def directions_in_use(table, signs):
    """trace(C)^2 / trace(C^2) of the average cloud: d if it is round, 1 if it is a line."""
    x = table.reshape(-1, W, table.shape[1])[signs]
    moved = (x - x.mean(1, keepdims=True)).reshape(-1, table.shape[1])
    spread = moved.T @ moved
    return float(np.trace(spread) ** 2 / (spread ** 2).sum())
