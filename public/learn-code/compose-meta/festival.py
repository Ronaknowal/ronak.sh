"""The festival world: 4 pieces before the interval, 4 after it, and the minutes needed to change the stage.

A piece before the interval costs minutes to clear, a piece after it costs minutes to build.
The joining rule of a festival is:  minutes = longer job + share x shorter job.
  share 1   one crew clears and then builds: the two jobs add up
  share 0   two crews work at once: only the longer job counts
The part times are drawn evenly from a range that keeps the average change at 10 minutes for every share,
so the level of the minutes does not give the rule away. NumPy only.
"""
import os
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(_v, "1")
import numpy as np

NOISE = 0.3          # spread of one timing, in minutes
SEENS = (7, 9, 12, 15)


def part_range(share):
    """Lowest and highest part time for a rule, chosen so that the average change is 10 minutes."""
    share = np.asarray(share, float)
    low = 2 - share
    return low, low + (10 - low * (1 + share)) / (2 / 3 + share / 3)


def join(share, clear, build):
    """Minutes of every pair: clear [n, 4], build [n, 4] -> [n, 4, 4]."""
    a, b = clear[:, :, None], build[:, None, :]
    return np.maximum(a, b) + np.asarray(share, float).reshape(-1, 1, 1) * np.minimum(a, b)


def draw(rng, n, shares):
    """n festivals, each with a rule taken at random from `shares`. Returns rule, true minutes, timed minutes."""
    share = np.asarray(shares, float)[rng.integers(len(shares), size=n)]
    low, high = part_range(share)
    clear = low[:, None] + (high - low)[:, None] * rng.random((n, 4))
    build = low[:, None] + (high - low)[:, None] * rng.random((n, 4))
    truth = join(share, clear, build)
    return share, truth, truth + NOISE * rng.normal(size=truth.shape)


def holes(rng, n, seen):
    """For each festival a random choice of exactly `seen` timed squares (seen may differ per festival)."""
    order = rng.random((n, 16)).argsort(1).argsort(1)
    return (order < np.broadcast_to(seen, (n,))[:, None]).reshape(n, 4, 4)


def hang_together(mask):
    """[n, 4, 4] True where row i and column j are connected through seen squares (then a sum fixes the square)."""
    m = mask.astype(int)
    r = m.copy()
    for _ in range(4):
        r = ((r @ m.transpose(0, 2, 1) @ r + r) > 0).astype(int)
    return r > 0


def past(seed, shares, n=2000):
    """The timing sheets of n earlier festivals, every square timed. Nobody wrote down the rule."""
    return draw(np.random.default_rng([seed, 0]), n, shares)[2]


def test_list(seed, share, seen, n):
    """A fixed list of new festivals for one rule and one number of seen squares."""
    rng = np.random.default_rng([seed, int(round(10 * share)), seen])
    _, truth, timed = draw(rng, n, (share,))
    return truth, timed, holes(rng, n, seen)


def errors(pred, truth, mask):
    """Per festival: sum of squared errors on the unseen squares, and how many unseen squares there are."""
    ask = ~mask
    return (((pred - truth) ** 2) * ask).sum((1, 2)), ask.sum((1, 2))


def miss(pred, truth, mask):
    """Typical miss in minutes on unseen squares, against the minutes without timing noise."""
    se, count = errors(pred, truth, mask)
    return float(np.sqrt(se.sum() / count.sum()))
