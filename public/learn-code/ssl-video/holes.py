"""The ways of hiding places of a film, with exact counts, shared by every programme.

A film has F pictures and PLACES places; a place is one patch position, the same
in every picture. `want` = round(share * F * PLACES) places are hidden in every
film when holes are drawn place by place. A tube hides whole places and a hidden
picture hides PLACES at once, so those ways round `want` to the nearest whole tube
or picture; `mask.mean()` is the share really hidden.

  place by place   drawn for each place of each picture on its own
  tube             one draw per place, the same for every picture (VideoMAE)
  whole pictures   whole pictures hidden, at most F - 1 of them: one picture always
                   stays visible, or there would be nothing left to fill from
  blocks through time   joined blocks of places, hidden in every picture (V-JEPA's
                   multi-block, in miniature)
"""
import numpy as np
import films as W

F, PLACES = W.FRAMES, W.PLACES
GY, GX = W.HIGH // W.PATCH, W.WIDE // W.PATCH
TOK = F * PLACES
WAYS = ("place by place", "tube", "whole pictures", "blocks through time")


def pick(rng, n, total, how_many):
    """Exactly how_many of total for each of n rows, drawn without replacement."""
    order = np.argsort(rng.random((n, total)), axis=1)
    m = np.zeros((n, total), bool)
    np.put_along_axis(m, order[:, :how_many], True, axis=1)
    return m


def draw(way, n, share, rng):
    """[n, F, PLACES] of True where hidden."""
    want = int(round(share * TOK))
    if way == "place by place":
        return pick(rng, n, TOK, want).reshape(n, F, PLACES)
    if way == "tube":
        k = int(round(want / F))
        return np.repeat(pick(rng, n, PLACES, k).reshape(n, 1, PLACES), F, 1)
    if way == "whole pictures":
        k = min(F - 1, int(round(want / PLACES)))
        return np.repeat(pick(rng, n, F, k).reshape(n, F, 1), PLACES, 2)
    if way == "blocks through time":
        k = int(round(want / F))
        m = np.zeros((n, GY, GX), bool)
        for i in range(n):
            while m[i].sum() < k:
                h = int(rng.integers(1, GY + 1)); w = int(rng.integers(2, GX + 1))
                r = int(rng.integers(0, GY - h + 1)); c = int(rng.integers(0, GX - w + 1))
                m[i, r:r + h, c:c + w] = True
            while m[i].sum() > k:                       # give one place back
                lit = np.flatnonzero(m[i].reshape(-1))
                m[i].reshape(-1)[rng.choice(lit)] = False
        return np.repeat(m.reshape(n, 1, PLACES), F, 1)
    raise ValueError(way)


def visible_copy(mask):
    """For every hidden place: is the same place visible one picture earlier, and
    somewhere earlier, and at any other time? Three boolean arrays [n, F, PLACES]."""
    seen = ~mask
    just = np.zeros_like(mask); earlier = np.zeros_like(mask)
    for t in range(1, F):
        just[:, t] = seen[:, t - 1]
        earlier[:, t] = earlier[:, t - 1] | seen[:, t - 1]
    anytime = np.zeros_like(mask)
    for t in range(F):
        anytime[:, t] = np.delete(seen, t, 1).any(1)
    return just, earlier, anytime


def keep_indices(mask):
    """Token numbers of the visible places, the same count in every row."""
    flat = mask.reshape(len(mask), -1)
    how_many = int((~flat[0]).sum())
    if not (flat.sum(1) == flat[0].sum()).all():
        raise ValueError("the rows hide different numbers of places")
    return np.argsort(flat, axis=1, kind="stable")[:, :how_many].astype(np.int64)
