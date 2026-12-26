"""Prints every table of the lesson from measured.json, without any training. python tables.py"""
import json
import math
import pathlib

import numpy as np

from ssl_eval import interval

M = json.loads((pathlib.Path(__file__).parent / "measured.json").read_text())
CHOSEN = json.loads((pathlib.Path(__file__).parent / "chosen.json").read_text())
TOWNS = range(11, 21)
ARMS = ["all parts", "no slow copy", "no forecast", "no forecast, faster copy", "both sides corrected", "neither part", "fixed random copy",
        "fixed random copy, same photograph", "all parts, plain start", "all parts, plain start, batch normalisation"]
SORTING = ["centred and sharp", "sharp only", "centred only", "neither push", "no slow copy"]
RIVALS = ["hand rule", "linear CCA", "labels alone, 1 photograph", "pixels", "untrained", "untrained, rescaled start"]
slug = lambda arm: arm.replace(" ", "-").replace(",", "")


def rows(arm, steps):
    if arm in RIVALS:
        return [M[f"town{n}_{arm}"] for n in TOWNS]
    fixed = CHOSEN["fixed random copy"]["rate"] if arm.startswith(("fixed", "round")) else None
    out = []
    for n in TOWNS:
        found = [k for k in M if k.startswith(f"town{n}_{slug(arm)}_rate") and k.endswith(f"_n{steps}") and (fixed is None or f"_rate{fixed:g}_" in k)]
        assert len(found) == 1, (n, arm, steps, found)
        out.append(M[found[0]])
    return out


def column(arm, what, steps=4800):
    return np.array([r[what] for r in rows(arm, steps)], float)


def wilson(k, n=10, z=1.96):
    p, d = k / n, 1 + z * z / n
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return f"{k} of {n} ({max(0, (p + z * z / (2 * n) - half) / d):.2f} to {min(1, (p + z * z / (2 * n) + half) / d):.2f})"


def gap(name, a, b):
    mean, low, high = interval(np.asarray(a) - np.asarray(b))[:3]
    print(f"{name:75s} {mean:+.3f} ({low:+.3f} to {high:+.3f})")


if __name__ == "__main__":
    print("Experiment A, towns 11 to 20, 4800 steps. Spread and directions of the student's z; h: spread and blank units of 64; share right\n")
    for arm in ARMS:
        z = column(arm, "z_spread")
        print(f"{arm:46s} z {np.mean(z):.3f} ({z.min():.3f} to {z.max():.3f}), {column(arm, 'z_rank').mean():4.1f} directions | h {column(arm, 'h_spread').mean():.2f}, blank {column(arm, 'blank').mean():4.1f} | 8 + 8 labels {column(arm, 'few').mean():.3f} | 1500 labels {column(arm, 'all').mean():.3f} | loss {column(arm, 'loss').mean():.4f}")
    for arm in RIVALS:
        every = column(arm, "all").mean() if "all" in rows(arm, 0)[0] else float("nan")
        print(f"{arm:46s} 8 + 8 labels {column(arm, 'few').mean():.3f} | 1500 labels {every:.3f}")
    print("\nSpread of z above .3:", {a: wilson(int((column(a, "z_spread") > .3).sum())) for a in ARMS})
    print("Spread of z below .05:", {a: wilson(int((column(a, "z_spread") < .05).sum())) for a in ARMS}, "\n")
    print("Differences, 95% t interval over the ten towns")
    few = lambda arm, steps=4800: column(arm, "few", steps)
    every = lambda arm, steps=4800: column(arm, "all", steps)
    for other in ["untrained", "pixels", "no slow copy", "no forecast", "no forecast, faster copy", "both sides corrected", "neither part", "fixed random copy", "all parts, plain start",
                  "all parts, plain start, batch normalisation", "hand rule", "linear CCA", "labels alone, 1 photograph"]:
        gap(f"all parts minus {other}, 8 + 8 labels", few("all parts"), few(other))
        if "labels alone" not in other:
            gap(f"all parts minus {other}, 1500 labels", every("all parts"), every(other))
    gap("rescaled minus plain start, spread of z", column("all parts", "z_spread"), column("all parts, plain start", "z_spread"))
    gap("fixed copy: another minus the same photograph, 8 + 8 labels", few("fixed random copy"), few("fixed random copy, same photograph"))
    for a in ("fixed random copy", "fixed random copy, same photograph", "no slow copy", "no forecast", "both sides corrected", "neither part", "all parts, plain start"):
        gap(f"{a} minus untrained, 8 + 8 labels", few(a), few("untrained"))
    gap("linear CCA minus hand rule, 8 + 8 labels", few("linear CCA"), few("hand rule")); gap("linear CCA minus hand rule, 1500 labels", every("linear CCA"), every("hand rule"))

    print("\nExperiment R: rounds of 2400 steps, each with a new student")
    for k in (1, 2):
        print(f"round {k}: 8 + 8 labels {few(f'round {k}', 2400).mean():.3f}, 1500 labels {every(f'round {k}', 2400).mean():.3f}, spread of z {column(f'round {k}', 'z_spread', 2400).mean():.3f}")
    gap("round 2 minus one round of 4800 steps, 8 + 8 labels", few("round 2", 2400), few("fixed random copy"))
    gap("round 2 minus one round of 4800 steps, 1500 labels", every("round 2", 2400), every("fixed random copy"))
    gap("round 2 minus round 1, 8 + 8 labels", few("round 2", 2400), few("round 1", 2400))
    for a in ("all parts", "hand rule", "linear CCA"):
        gap(f"round 2 minus {a}, 8 + 8 labels", few("round 2", 2400), few(a)); gap(f"round 2 minus {a}, 1500 labels", every("round 2", 2400), every(a))

    print("\nExperiment B, sorting, 2400 steps, 64 drawers (ln 64 = 4.159). H_own, H_all, told: older self, last step; spread: student")
    for start in ("", ", rescaled start"):
        print("First weights as drawn (the plan)" if not start else "First weights rescaled (run by mistake before the planned one)")
        for arm in SORTING:
            arm = arm + start
            own, all_, z = column(arm, "own", 2400), column(arm, "every", 2400), column(arm, "z_spread", 2400)
            t = all_ - own
            print(f"{arm:36s} H_own {own.mean():.3f} ({own.min():.3f} to {own.max():.3f}) H_all {all_.mean():.3f} ({all_.min():.3f} to {all_.max():.3f}) told {t.mean():.3f} ({t.min():.3f} to {t.max():.3f})"
                  f" spread {z.mean():.3f} ({z.min():.3f} to {z.max():.3f}) | 8 + 8 {few(arm, 2400).mean():.3f} | 1500 {every(arm, 2400).mean():.3f} | told above 1: {wilson(int((t > 1).sum()))}, below .1: {wilson(int((t < .1).sum()))}, H_all below .1: {int((all_ < .1).sum())}, H_own above 4: {int((own > 4).sum())}")
    gap("centred and sharp minus untrained, 8 + 8 labels", few("centred and sharp", 2400), few("untrained"))
    for a in ("centred only", "sharp only"):
        gap(f"{a} minus untrained, 8 + 8 labels", few(a, 2400), few("untrained")); gap(f"{a} minus pixels, 8 + 8 labels", few(a, 2400), few("pixels"))
    gap("centred and sharp minus hand rule, 8 + 8 labels", few("centred and sharp", 2400), few("hand rule")); gap("centred and sharp minus linear CCA, 8 + 8 labels", few("centred and sharp", 2400), few("linear CCA"))
    print("\nWhat the drawer tells about each property, percent of ln 2 (brick, gable, shutters, balcony, door left, awning)")
    for n, r in zip(TOWNS, rows("centred and sharp", 2400)):
        print(n, [round(100 * v / math.log(2)) for v in r["tells"]], "drawers used", r["drawers"], "sum in nats %.2f, told %.2f" % (sum(r["tells"]), r["every"] - r["own"]))
