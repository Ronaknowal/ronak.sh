"""One exam, six past sets of equal size. Only the overlap with the exam differs.

    python overlaps.py 300 301 ...       writes runs/overlaps-<world>.json

Exam: 64 signs (two of the first four and two of the next four signs of 16 scripts), drawn by
writers 20 to 39. Each past set holds 20 drawings of each of its signs: 64 signs that depend on
the kind of overlap, and, in the larger version, 200 signs of ten more scripts for everybody.
"""
import json
import sys

import numpy as np

from exact import exact_one_shot
from glyphs import make_glyphs, rows_of
from linear_map import RIDGES, _unit, discriminant, fit_linear_map
from rivals import centre, stroke_features

OLD, NEW = np.arange(20), np.arange(20, 40)                    # writers
SHARED_BASE = np.arange(32 * 20, 42 * 20)                      # 200 signs of scripts 32 to 41


def pick(scripts, places):
    """In each script: two sibling signs of the first four and two of the second four."""
    return np.array([20 * s + 4 * four + k for s in scripts for four in (0, 1) for k in places])


EXAM = pick(range(16), (0, 1))
SIBLINGS = pick(range(16), (2, 3))                             # the other two signs of the same fours
ELSEWHERE = pick(range(16, 32), (2, 3))                        # the same pattern in 16 other scripts
SAME_SCRIPT = np.array([20 * s + 4 * four + k for s in range(16) for four in (2, 3) for k in (2, 3)])

PAST = {"clean": (ELSEWHERE, OLD), "same writers": (ELSEWHERE, NEW), "same scripts": (SAME_SCRIPT, OLD),
        "sibling signs": (SIBLINGS, OLD), "same signs": (EXAM, OLD), "very drawings": (EXAM, NEW)}


def past_sets(size):
    base = SHARED_BASE if size == 264 else SHARED_BASE[:0]
    return {name: (np.concatenate([base, signs]), writers) for name, (signs, writers) in PAST.items()}


def ruler(columns, world, signs, writers, ridge, numbers=40):
    """The learned ruler from given columns -> all drawings of the world in the new numbers."""
    rows, _ = rows_of(world, signs, writers)
    middle, weights = discriminant(columns[rows].reshape(len(signs), len(writers), -1), numbers, ridge)
    return _unit((columns - middle) @ weights)


def main(seed):
    world = make_glyphs(seed, scripts=42, writers=40)
    pictures = world.flat()
    columns = stroke_features(pictures).astype(np.float64)
    exam = rows_of(world, EXAM, NEW)[0]
    signs = np.arange(64)

    def score(table, ways=(5, 20)):
        mean, per_sign = exact_one_shot(table[exam], signs, 20, ways)
        return mean.tolist(), per_sign[:, 0]

    out = {"seed": seed, "floors": {"raw pixels": score(pictures)[0], "centred pixels": score(centre(pictures))[0]}}
    out["floors"]["stroke directions"], plain = score(columns)
    for size in (264, 64):
        sets = past_sets(size)
        rule = fit_linear_map(world, *sets["clean"])           # the ridge that the clean past set picks for itself
        table = {name: {} for name in sets}
        for name, (past, writers) in sets.items():
            for ridge in RIDGES:
                table[name][str(ridge)], gain = score(ruler(columns, world, past, writers, ridge))
        out[str(size)] = {"ridge": rule.ridge, "held out": {str(k): v for k, v in rule.held_out.items()}, "scores": table}
    # Half of the exam's signs lay in the past, nobody says which.
    known = np.arange(64) % 4 < 2
    mixed = np.concatenate([SHARED_BASE, ELSEWHERE[known], EXAM[known]])
    gains = {}
    for name, past in (("clean", past_sets(264)["clean"][0]), ("half leaked", mixed)):
        _, by_sign = score(ruler(columns, world, past, OLD, out["264"]["ridge"]))
        gains[name] = {"known": float((by_sign - plain)[known].mean()), "new": float((by_sign - plain)[~known].mean()),
                       "scatter": float((by_sign - plain).std()), "mean": float(by_sign.mean()),
                       "by sign": np.round(by_sign - plain, 5).tolist()}
    out["half"] = gains
    json.dump(out, open(f"runs/overlaps-{seed}.json", "w"), indent=1)
    for size in ("264", "64"):
        r = str(out[size]["ridge"])
        print(seed, size, "ridge", r, "nothing learned %.3f" % out["floors"]["stroke directions"][0],
              " ".join(f"{n} {v[r][0]:.3f}" for n, v in out[size]["scores"].items()), flush=True)


if __name__ == "__main__":
    for seed in map(int, sys.argv[1:]):
        main(seed)
