"""Choosing the settings, on setting shops only (200 to 202, and 203 to 209 for the later searches): two splits of the 3,000 weights times three step sizes for every arm in the first search; after closure round 1, one to three hidden layers for every written arm, narrower writers until the error turned, and degree and depth for the curves handed in, every search starting at step .04.

python settings.py bleed joined,tables     writes runs/settings.jsonl
python settings.py more                    one try further on for every arm: the next split beyond the better one, at the
                                           best step size, and step size .2 where .1 was best
python settings.py depths bleed tables     one and three hidden layers for a written net; two are tried by the lines above
python settings.py wider                   five more tries: widths that the search above had passed over
python settings.py more-shops              all tables on bleed papers: writers 8 and 12 on seven more shops
python settings.py curves                  Legendre polynomials handed in, odd papers"""
import json, sys
from train import save, train

SPLITS = {"joined": (2, 3), "products": (2, 3), "shifts": (14, 24), "scales": (14, 24), "first": (12, 16), "tables": (8, 18)}
STEPS = (0.015, 0.04, 0.1)
BEYOND = {"joined": (1, 4), "products": (1, 4), "shifts": (8, 32), "scales": (8, 32), "first": (8, 20), "tables": (5, 24)}

WIDTHS = (3, 5, 8, 12, 16, 20, 24, 28, 34, 40)
LADDER = (0.015, 0.04, 0.1, 0.2)


def rows(world, arm):
    return [r for r in (json.loads(line) for line in open("runs/settings.jsonl")) if (r["world"], r["arm"]) == (world, arm)]


def error(world, arm, size, step, **k):
    """mean error on the three shops; a setting that was tried is read, not run again"""
    for r in rows(world, arm):
        if (r["size"], r["step"], r.get("hidden", 2), r.get("degree", 0)) == (size, step, k.get("hidden", 2), k.get("degree", 0)):
            return sum(r["error"]) / 3
    row, _ = train(world, arm, size, step, 1500, [200, 201, 202], **k)
    save("settings", row)
    print(json.dumps(row), flush=True)
    return sum(row["error"]) / 3


def climb(f, ladder, at, way):
    """walk along the ladder in one direction while the error falls; returns the place and its error"""
    now = f(ladder[at])
    while 0 <= at + way < len(ladder) and f(ladder[at + way]) < now:
        at += way
        now = f(ladder[at])
    return at, now


def depths(world, arm):
    score = lambda r: sum(r["error"]) / 3
    top = min((r for r in rows(world, arm) if r.get("hidden", 2) == 2), key=score)
    near = min(range(len(WIDTHS)), key=lambda i: abs(WIDTHS[i] - top["size"]))
    for hidden in (1, 3):
        start = 0.04                                     # the middle of the list; best for written nets in most cases
        f = lambda H, step=start: error(world, arm, H, step, hidden=hidden)
        a, b = f(WIDTHS[near]), f(WIDTHS[near - 1])
        if min(a, b) > 1.5 * min(map(score, rows(world, arm))) and min(a, b) > 1.5 * score(top):
            continue
        at, now = climb(f, WIDTHS, near - 1, -1) if b < a else climb(f, WIDTHS, near, 1)
        for way in (-1, 1):
            climb(lambda step: f(WIDTHS[at], step), LADDER, LADDER.index(start), way)
    f = lambda H: error(world, arm, H, top["step"])
    tried = sorted(r["size"] for r in rows(world, arm) if r.get("hidden", 2) == 2)
    if top["size"] in (tried[0], tried[-1]):
        climb(f, WIDTHS, WIDTHS.index(top["size"]), 1 if top["size"] == tried[-1] else -1)


def handed_curves():
    f = lambda degree, hidden=2, step=0.04: error("odd", "curves", hidden, step, degree=degree)
    at, _ = climb(f, (3, 5, 7, 9), 1, 1 if f(7) < f(5) else -1)
    degree = (3, 5, 7, 9)[at]
    hidden = min((1, 2, 3), key=lambda h: f(degree, h))
    for way in (-1, 1):
        climb(lambda step: f(degree, hidden, step), LADDER, 1, way)


if __name__ == "__main__":
    world = sys.argv[1]
    if world == "depths":
        for arm in sys.argv[3].split(","):
            depths(sys.argv[2], arm)
        sys.exit()
    if world == "more-shops":                             # a writer of 5 broke down in 3 of the 10 scored shops
        for size in (8, 12):
            row, _ = train("bleed", "tables", size, 0.04, 1500, list(range(203, 210)), hidden=1)
            save("settings_more_shops", row)
            print(json.dumps(row), flush=True)
        sys.exit()
    if world == "wider":
        for arm, size, hidden in (("scales", 16, 3), ("scales", 20, 3), ("scales", 24, 3), ("first", 28, 2), ("first", 34, 2)):
            error("odd", arm, size, 0.04, hidden=hidden)
        sys.exit()
    if world == "curves":
        handed_curves()
        sys.exit()
    if world == "more":
        from finals import best
        first = {(w, a): best(w, a) for w in ("bleed", "odd") for a in SPLITS if (w, a) != ("odd", "shifts")}
        for (w, arm), (size, step) in first.items():
            tries = [(BEYOND[arm][SPLITS[arm].index(size)], step)] + ([(size, 0.2)] if step == 0.1 else [])
            for size, step in tries:
                row, _ = train(w, arm, size, step, 1500, [200, 201, 202])
                save("settings", row)
                print(json.dumps(row), flush=True)
        sys.exit()
    for arm in sys.argv[2].split(","):
        for size in SPLITS[arm]:
            for step in STEPS:
                row, _ = train(world, arm, size, step, 1500, [200, 201, 202])
                save("settings", row)
                print(json.dumps(row), flush=True)
