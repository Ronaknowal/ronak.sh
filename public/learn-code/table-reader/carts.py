"""Made-up melon carts, and the exact share of a program that makes them.

A melon has two measures between -1 and 1 (tone, patch) and is sweet or not.
A cart comes from one field, and a field is one rule: the chance of sweet at every place.
Rules are rows of six numbers: kind, a, b, c, d, e.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
from itertools import product
import numpy as np

SURE = (.8, .9, .97)
CUTS = np.linspace(-.76, .76, 39)


def rules(kind):
    if kind == "step":      # measure, sweet side, cut, how sure: 2 x 2 x 39 x 3 = 468
        rows = [(0, m, s, c, h, 0) for m, s, c, h in product((0, 1), (-1, 1), CUTS, SURE)]
    elif kind == "slope":   # direction, offset, steepness: 48 x 21 x 4 = 4032
        rows = [(1, a, c, k, 0, 0) for a, c, k in product(np.arange(48) * np.pi / 24, np.linspace(-.8, .8, 21), (2, 4, 8, 16))]
    elif kind == "ring":    # middle, radius, sweet inside (1) or outside (-1), how sure: 25 x 4 x 2 x 3 = 600
        spots = np.linspace(-.5, .5, 5)
        rows = [(2, u, v, r, s, h) for u, v, r, s, h in product(spots, spots, (.4, .5, .6, .7), (1, -1), SURE)]
    elif kind == "nothing":  # the measures say nothing: nine equal chances
        rows = [(3, p, 0, 0, 0, 0) for p in np.linspace(.1, .9, 9)]
    return np.array(rows, float)


BOTH = {"step": .5, "slope": .5}
SLOPES = {"slope": 1.}
ALL = {"step": 1 / 3, "slope": 1 / 3, "ring": 1 / 3}
WITH_NOTHING = {"step": .375, "slope": .375, "nothing": .25}
PROGRAMS = {"both": BOTH, "slopes": SLOPES, "all": ALL}


def rule_table(program):
    """All rules of a program, and the share of fields that follow each."""
    tables = [rules(kind) for kind in program]
    return np.concatenate(tables), np.concatenate([np.full(len(t), share / len(t)) for t, share in zip(tables, program.values())])


def tiny_table():
    """Ringing (1) or dull (-1): ringing ones are sweet, dull ones are sweet, sound says nothing."""
    return np.array([(0, 0, 1, 0, .9, 0), (0, 0, -1, 0, .9, 0), (3, .5, 0, 0, 0, 0)], float), np.array([.5, .25, .25])


def chance(rule, x, lib=np):
    """rule [..., 6], x [..., melons, 2] -> chance of sweet [..., melons]. lib is numpy or torch."""
    kind, a, b, c, d, e = (rule[..., None, i] for i in range(6))
    tone, patch = x[..., 0], x[..., 1]
    step = lib.where(b * (lib.where(a == 0, tone, patch) - c) > 0, d, 1 - d)
    slope = 1 / (1 + lib.exp(-c * (lib.cos(a) * tone + lib.sin(a) * patch - b)))
    ring = lib.where(d * (c - lib.sqrt((tone - a) ** 2 + (patch - b) ** 2)) > 0, e, 1 - e)
    return lib.where(kind == 0, step, lib.where(kind == 1, slope, lib.where(kind == 2, ring, a)))


def draw(rng, program, carts, melons):
    table, share = rule_table(program)
    x = rng.uniform(-1, 1, (carts, melons, 2))
    p = chance(table[rng.choice(len(table), carts, p=share)], x)
    return x, (rng.random(p.shape) < p).astype(int)


def exact_share(table, share, x, y, asked):
    """Every rule counts as much as it explains the cut melons. x [carts, n, 2], y [carts, n], asked [carts, m, 2]."""
    p = np.clip(chance(table[None], x[:, None]), 1e-9, 1 - 1e-9)
    log = np.log(share) + np.where(y[:, None] == 1, np.log(p), np.log(1 - p)).sum(-1)
    weight = np.exp(log - log.max(1, keepdims=True))
    weight /= weight.sum(1, keepdims=True)
    return (weight[:, None] @ chance(table[None], asked[:, None]))[:, 0]


def log_score(p, y):
    """Higher is better. Every method's chances are kept between .01 and .99."""
    p = np.clip(p, .01, .99)
    return np.where(y == 1, np.log(p), np.log(1 - p))
