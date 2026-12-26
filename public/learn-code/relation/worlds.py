"""The shared signs, described by numbers, and cards dealt from them. Needs only NumPy.

    python worlds.py 1190 folder      describe world 1190 and keep it in the folder
"""
import os
import sys

import numpy as np

PAST, CHOOSE, TEST = np.arange(360), np.arange(360, 440), np.arange(440, 600)      # signs
WRITERS = 20


def describe(seed):
    """-> dict of tables [600 signs, 20 writers, numbers], each drawing less the past mean and of length 1."""
    from glyphs import make_glyphs, split_signs
    from linear_map import fit_linear_map
    from rivals import centre, stroke_features
    world = make_glyphs(seed)
    past = split_signs(world)["train"]
    assert np.array_equal(past, PAST)
    flat = world.flat()

    def tidy(table):
        table = table.reshape(600, WRITERS, -1)
        table = table - table[PAST].mean((0, 1))
        return (table / np.maximum(np.linalg.norm(table, axis=-1, keepdims=True), 1e-12)).astype(np.float32)
    # The map asks for the stroke directions of its drawings, always the first ones of the world: work them out once.
    strokes = stroke_features(flat)
    fitted = fit_linear_map(world, past, describe=lambda pictures: strokes[:len(pictures)])
    return {"linear map": tidy(fitted(flat)), "stroke directions": tidy(strokes),
            "centred pixels": tidy(centre(flat)), "raw pixels": tidy(flat)}


def load(seed, folder=None):
    folder = folder or os.environ.get("RELATION_CACHE")
    path = folder and os.path.join(folder, f"signs-{seed}.npz")
    if path and os.path.exists(path):
        return {k.replace("_", " "): v for k, v in np.load(path).items()}
    tables = describe(seed)
    if path:
        np.savez(path, **{k.replace(" ", "_"): v for k, v in tables.items()})
    return tables


if __name__ == "__main__":
    for seed in sys.argv[1:-1]:
        load(int(seed), sys.argv[-1])
