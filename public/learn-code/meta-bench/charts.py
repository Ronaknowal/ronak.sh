"""The same signs on different charts. Needs NumPy and the shared glyph programs.

    ordinary, easier, harder = same_signs(710, [1, 0.25, 1.5], scripts=62)
    pictures = altered(ordinary.flat(), "specks", np.random.default_rng(0))

`same_signs` gives worlds with the same signs and the same writers; only the strength of the
writers' habits and wobble differs. The altered charts change the finished pictures instead.
"""
import numpy as np

import glyphs
from glyphs import Hand, make_glyphs

CHARTS = ("ordinary", "specks", "negative", "pale")


def same_signs(seed, factors, scripts):
    """One world per factor. The clean signs do not depend on the factor, so they are worked out once."""
    original, kept = glyphs._script, []

    def remember(*arguments):
        kept.append(original(*arguments))
        return kept[-1]

    worlds = []
    try:
        for number, factor in enumerate(factors):
            replay = iter(kept)
            glyphs._script = remember if number == 0 else (lambda *arguments: next(replay))
            worlds.append(make_glyphs(seed, scripts=scripts, hand=Hand().scaled(factor)))
    finally:
        glyphs._script = original
    return worlds


def altered(pictures, chart, rng):
    """pictures [B, 400], ink from 0 to 1 -> the same drawings on another chart, float32 [B, 400]."""
    if chart == "ordinary":
        return pictures
    if chart == "specks":                                     # 8 cells in 100 get a spot of ink
        spots = (rng.random(pictures.shape) < 0.08) * rng.uniform(0.5, 1, pictures.shape)
        return np.maximum(pictures, spots).astype(np.float32)
    if chart == "negative":                                   # light strokes on dark paper
        return 1 - pictures
    if chart == "pale":                                       # weak contrast and grainy paper
        return np.clip(0.4 * pictures + 0.3 + rng.normal(0, 0.08, pictures.shape), 0, 1).astype(np.float32)
    raise ValueError(f"unknown chart {chart!r}")
