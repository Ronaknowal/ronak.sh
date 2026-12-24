"""Load AG News, and keep near-copies on one side of every split.

The data set's licence is listed as unknown, so nothing here prints or saves article text:
results refer to rows by number.
"""
import os
from pathlib import Path

import numpy as np

WORK = Path(os.environ.get("TEXT_WORK", "work"))
WORK.mkdir(exist_ok=True)
N_TRAIN = 120_000
CLASSES = ("World", "Sports", "Business", "Sci/Tech")
THRESHOLD = 0.5        # at least half of all shingles shared; see audit_threshold.py


def load_rows():
    """Training rows first, then test rows. Needs `datasets`; about 30 MB once."""
    from datasets import load_dataset
    data = load_dataset("fancyzhx/ag_news")
    text = list(data["train"]["text"]) + list(data["test"]["text"])
    label = np.array(list(data["train"]["label"]) + list(data["test"]["label"]))
    return text, label


def group_ids():
    from near_duplicates import groups_at
    p = np.load(WORK / "pairs.npz")
    return groups_at(p["a"], p["b"], p["j"], THRESHOLD, N_TRAIN + 7600)


def split_rows(group):
    """Deal whole groups of training rows into pool, tune and compare rows (seed 0)."""
    rng = np.random.default_rng(0)
    train_groups = rng.permutation(np.unique(group[:N_TRAIN]))
    share = np.zeros(group.max() + 1, dtype=int)
    size = np.bincount(group[:N_TRAIN], minlength=group.max() + 1)
    filled = np.cumsum(size[train_groups])
    share[train_groups[filled <= 5_000]] = 1                          # tune
    share[train_groups[(filled > 5_000) & (filled <= 20_000)]] = 2    # compare
    side = share[group[:N_TRAIN]]
    return {name: np.flatnonzero(side == i) for i, name in enumerate(("pool", "tune", "compare"))}


def interval(gain, group, draws_axis=True, repeats=2000, seed=0):
    """95% interval for the mean of gain[draw, row], in points.

    Resamples training draws and whole groups of evaluation rows together."""
    rng = np.random.default_rng(seed)
    gain = np.atleast_2d(np.asarray(gain, dtype=float))
    _, g = np.unique(group, return_inverse=True)
    size = np.bincount(g)
    total = np.stack([np.bincount(g, weights=row) for row in gain])    # draw x group
    out = np.empty(repeats)
    for r in range(repeats):
        weight = np.bincount(rng.integers(len(size), size=len(size)), minlength=len(size))
        d = rng.integers(len(gain), size=len(gain)) if draws_axis else np.arange(len(gain))
        out[r] = (total[d] @ weight).sum() / (len(gain) * (size @ weight))
    return 100 * gain.mean(), *(100 * np.percentile(out, (2.5, 97.5)))
