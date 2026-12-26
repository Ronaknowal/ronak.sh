"""How many past writers, how many past scripts? The exam stays the same at every step.

    python dials.py 320 321 ...          writes runs/dials-<world>.json

Writers: 360 past signs; exam = 80 other signs, always drawn by the same two writers of a draw.
Past = these two + p - 2 companions, or two others + the same companions.
Scripts: past = signs 0 to 9 of p scripts; exam = signs 10 to 19 of the same two scripts, cards
from one script. Plain, or with a ruled paper that belongs to each script.
"""
import json
import sys

import numpy as np

from exact import exact_one_shot
from glyphs import make_glyphs, rows_of
from linear_map import _unit, discriminant
from overlaps import ruler
from rivals import stroke_features

STEPS = (2, 3, 5, 10, 20)
DRAWS = 6
RIDGE = 0.1                                                     # fixed for every step


def writers_dial(seed):
    world = make_glyphs(seed, writers=40)            # 30 scripts of 20 signs
    columns = stroke_features(world.flat()).astype(np.float64)
    past, exam = np.arange(360), np.arange(440, 520)
    rng = np.random.default_rng([seed, 7])
    draws = [rng.permutation(40) for _ in range(DRAWS)]

    def score(table, pair):
        return float(exact_one_shot(table[rows_of(world, exam, pair)[0]], np.arange(80), 2, (5,))[0][0])

    out = {"nothing": [score(columns, order[:2]) for order in draws]}
    for p in STEPS:
        out[str(p)] = {"same": [], "other": [], "spread same": [], "spread other": []}
        for order in draws:
            examined, companions, others = order[:2], order[2:p], order[38:]
            for name, two in (("same", examined), ("other", others)):
                writers = np.concatenate([two, companions])
                rows, _ = rows_of(world, past, writers)
                middle, weights = discriminant(columns[rows].reshape(len(past), p, -1), 40, RIDGE)
                table = (columns - middle) @ weights
                out[str(p)][name].append(score(_unit(table), examined))
                # Two drawings of one new sign by the examined pair: their spread in the ruler's own units.
                pair = table[rows_of(world, exam, examined)[0]].reshape(80, 2, -1)
                out[str(p)][f"spread {name}"].append(float(((pair[:, 0] - pair[:, 1]) ** 2).mean() / 2))
    return out


def ruled(world, seed, strength):
    """Each script has its own ruled paper: angle and distance of the lines. The place is new each time."""
    pictures = world.images.astype(np.float32) / 255
    if strength == 0:
        return pictures.reshape(-1, 400)
    scripts = world.script.max() + 1
    paper, place = np.random.default_rng([seed, 50]), np.random.default_rng([seed, 51])
    angle, gap = paper.uniform(0, np.pi, scripts), paper.uniform(4, 8, scripts)
    down, right = np.mgrid[:20, :20]
    for s in range(scripts):
        signs = np.flatnonzero(world.script == s)
        start = place.uniform(0, 2 * np.pi, (len(signs), pictures.shape[1], 1, 1))
        wave = np.cos(2 * np.pi * (np.cos(angle[s]) * right + np.sin(angle[s]) * down) / gap[s] + start)
        pictures[signs] = np.maximum(pictures[signs], strength * np.maximum(wave, 0) ** 4)
    return pictures.reshape(-1, 400)


def scripts_dial(seed, strength):
    world = make_glyphs(seed, scripts=40)
    columns = stroke_features(ruled(world, seed, strength)).astype(np.float64)
    rng = np.random.default_rng([seed, 9])
    draws = [rng.permutation(40) for _ in range(DRAWS)]
    signs = lambda scripts, a, b: np.concatenate([np.arange(20 * s + a, 20 * s + b) for s in scripts])

    def score(table, two):
        return float(np.mean([exact_one_shot(table[rows_of(world, signs([s], 10, 20))[0]], np.arange(10), 20, (5,))[0][0]
                              for s in two]))

    out = {"nothing": [score(columns, order[:2]) for order in draws]}
    for p in STEPS:
        out[str(p)] = {"same": [], "other": []}
        for order in draws:
            for name, two in (("same", order[:2]), ("other", order[38:])):
                past = np.sort(signs(np.concatenate([two, order[2:p]]), 0, 10))
                out[str(p)][name].append(score(ruler(columns, world, past, np.arange(20), RIDGE), order[:2]))
    return out


def main(seed):
    out = {"seed": seed, "writers": writers_dial(seed),
           "scripts plain": scripts_dial(seed, 0), "scripts ruled": scripts_dial(seed, 0.6)}
    json.dump(out, open(f"runs/dials-{seed}.json", "w"), indent=1)
    for name in ("writers", "scripts plain", "scripts ruled"):
        print(seed, f"{name:14s} nothing {np.mean(out[name]['nothing']):.3f}",
              " ".join(f"p={p}: {np.mean(out[name][str(p)]['same']):.3f}/{np.mean(out[name][str(p)]['other']):.3f}" for p in STEPS), flush=True)
    print(seed, "spread, seen/strangers", " ".join(f"p={p}: {np.mean(out['writers'][str(p)]['spread same']):.2f}/{np.mean(out['writers'][str(p)]['spread other']):.2f}" for p in STEPS), flush=True)


if __name__ == "__main__":
    for seed in map(int, sys.argv[1:]):
        main(seed)
