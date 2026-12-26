"""Which score picks a good setting for new signs? One ruler, 36 settings, three ways to choose.

    python choose.py 330 331 ...         writes runs/choose-<world>.json
    python choose.py --exam-only 330     keeps the 36 scores of each yardstick from the saved run,
                                         and repeats the rest

Learn from 120 signs of 6 scripts by writers 0 to 14. Choose by the 5-way score on
    past drawings           the same 120 signs, the same drawings
    past signs, new hands   the same 120 signs, writers 15 to 19
    new signs               80 signs of 4 other scripts, writers 15 to 19
Then examine only the three chosen settings on 240 signs of 12 further scripts, writers 20 to 24.
Nobody who drew for the exam has drawn anything that was used for learning or choosing.
The second part asks what the group for choosing costs, the third what peeking at the exam does.
"""
import json
import sys

import numpy as np

from exact import exact_one_shot
from glyphs import make_glyphs, rows_of
from linear_map import _unit, discriminant
from rivals import centre, stroke_features

RIDGES = (0.0001, 0.001, 0.01, 0.1, 1.0, 10.0)
NUMBERS = (5, 10, 20, 40, 80, 119)
LEARN, CHOOSE, EXAMINE = np.arange(15), np.arange(15, 20), np.arange(20, 25)        # writers
PAST, CHOOSING, EXAM = np.arange(120), np.arange(360, 440), np.arange(440, 680)     # signs
WAYS = ("past drawings", "past signs, new hands", "new signs")


def field(columns, world, signs):
    """All 36 rulers learned from `signs` by the learning writers."""
    rows, _ = rows_of(world, signs, LEARN)
    drawn = columns[rows].reshape(len(signs), len(LEARN), -1)
    tables = []
    for ridge in RIDGES:
        middle, weights = discriminant(drawn, max(NUMBERS), ridge)
        tables += [(columns, middle, weights[:, :n]) for n in NUMBERS]
    return tables


def score(entry, world, signs, writers):
    columns, middle, weights = entry
    rows = rows_of(world, signs, writers)[0]
    return float(exact_one_shot(_unit((columns[rows] - middle) @ weights), np.arange(len(signs)), len(writers), (5,))[0][0])


def main(seed, exam_only=False):
    world = make_glyphs(seed, scripts=34, writers=25)
    # Every writer has an own random stream: five more writers must not change the first twenty.
    assert np.array_equal(world.images[:, :20], make_glyphs(seed, scripts=34).images)
    pictures = world.flat()
    columns = stroke_features(pictures).astype(np.float64)
    exam_rows = rows_of(world, EXAM, EXAMINE)[0]
    plain = lambda table: float(exact_one_shot(table[exam_rows], np.arange(240), 5, (5,))[0][0])
    rulers = field(columns, world, PAST)
    if exam_only:
        old = json.load(open(f"runs/choose-{seed}.json"))
        yards = {name: old[name] for name in WAYS}
    else:
        yards = {name: [score(r, world, signs, writers) for r in rulers]
                 for name, signs, writers in zip(WAYS, (PAST, PAST, CHOOSING), (LEARN, CHOOSE, CHOOSE))}
    picks = {name: int(np.argmax(yards[name])) for name in WAYS}
    truth = {i: score(rulers[i], world, EXAM, EXAMINE) for i in sorted(set(picks.values()))}
    out = {"seed": seed, "ridges": RIDGES, "numbers": NUMBERS, **yards, "picks": picks,
           "true": {name: truth[i] for name, i in picks.items()}, "nothing": plain(columns), "centred": plain(centre(pictures))}
    # The price: 160 signs in all, some scripts kept back for choosing.
    pool = np.arange(160)
    whole, out["price"] = field(columns, world, pool), {}
    for back in (20, 40, 80):
        part = field(columns, world, pool[back:])
        best = int(np.argmax([score(r, world, pool[:back], CHOOSE) for r in part]))
        out["price"][str(back)] = {"pick": best, "without them": score(part[best], world, EXAM, EXAMINE),
                                   "learned again from all": score(whole[best], world, EXAM, EXAMINE)}
    # Peeking: the best of 36 on a small exam of one script, and the setting chosen beforehand on new signs.
    peek = []
    for s in range(12):
        by = [score(r, world, EXAM[20 * s:20 * s + 20], EXAMINE) for r in rulers]
        peek.append([max(by), by[picks["new signs"]]])
    out["peek"] = np.mean(peek, 0).tolist()
    json.dump(out, open(f"runs/choose-{seed}.json", "w"), indent=1)
    print(seed, f"nothing learned {out['nothing']:.3f}")
    for name, i in picks.items():
        print(f"   by {name:22s} ridge {RIDGES[i // 6]:<7} numbers {NUMBERS[i % 6]:<4} promised {yards[name][i]:.3f} true {out['true'][name]:.3f}")
    print("   price", {k: [round(v["without them"], 4), round(v["learned again from all"], 4)] for k, v in out["price"].items()}, "peek", np.round(out["peek"], 4), flush=True)


if __name__ == "__main__":
    for seed in (int(a) for a in sys.argv[1:] if a != "--exam-only"):
        main(seed, "--exam-only" in sys.argv)
