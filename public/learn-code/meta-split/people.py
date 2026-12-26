"""People or drawings? Twenty past writers, but only two drawings of each past sign.

    python people.py 320 321 ...         writes runs/people-<world>.json

As the writers dial of dials.py: 360 past signs, 80 exam signs by the same two writers of a draw,
the same six draws, ridge 0.1. In dials.py two past writers make 720 drawings and twenty make
7,200. Here each past sign is drawn by two of the twenty, picked at random for each sign: 720.
"""
import json
import sys

import numpy as np

from dials import DRAWS, RIDGE
from exact import exact_one_shot
from glyphs import make_glyphs, rows_of
from linear_map import _unit, discriminant
from rivals import stroke_features


def main(seed):
    world = make_glyphs(seed, writers=40)
    past, exam = np.arange(360), np.arange(440, 520)
    columns = np.zeros((600, 40, 200))
    for signs in (past, exam):                                          # only what is needed
        columns[signs] = stroke_features(world.flat()[rows_of(world, signs, range(40))[0]]).reshape(len(signs), 40, -1)
    rng, pairs = np.random.default_rng([seed, 7]), np.random.default_rng([seed, 8])
    draws = [rng.permutation(40) for _ in range(DRAWS)]                 # the draws of dials.py
    out = {"seed": seed, "same": [], "other": []}
    for order in draws:
        places = np.array([pairs.permutation(20)[:2] for _ in past])    # the same places in both past sets
        for name, two in (("same", order[:2]), ("other", order[38:])):
            writers = np.concatenate([two, order[2:20]])
            drawn = columns[past[:, None], writers[places]]             # [360 signs, 2 drawings, 200]
            middle, weights = discriminant(drawn, 40, RIDGE)
            table = _unit((columns[exam][:, order[:2]].reshape(160, -1) - middle) @ weights)
            out[name].append(float(exact_one_shot(table, np.arange(80), 2, (5,))[0][0]))
    json.dump(out, open(f"runs/people-{seed}.json", "w"), indent=1)
    print(seed, f"20 people, 720 drawings: seen {np.mean(out['same']):.3f} never seen {np.mean(out['other']):.3f}", flush=True)


if __name__ == "__main__":
    for seed in map(int, sys.argv[1:]):
        main(seed)
