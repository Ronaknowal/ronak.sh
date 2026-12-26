"""python keep_lists.py out.json world world ... : scores of the lists by hand on the same days as the networks, for the page."""
import json
import sys

import numpy as np

from laundry import PIECES, SIGNS, by_sight, choose_dials, days, lists, two_days, world_table

NAMES = ("nearest", "cut", "evidence", "fading", "per_basket")
out = {}
for seed in map(int, sys.argv[2:]):
    table = world_table(seed)
    dials, new = choose_dials(table), SIGNS["val" if seed >= 2090 else "test"]
    exam = days(np.random.default_rng(77), new, 600)
    others, returning = (two_days(np.random.default_rng(79 + same), new, 600, same) for same in (False, True))
    world = {"dials": {"cut": dials["cut"], "curve": [float(x) for x in dials["dial"][0]], "power": dials["dial"][1], "mean_cut": dials["mean_cut"], "keep": dials["keep"]}}
    for title, day, first in (("new", exam, 0), ("others_not_wiped", others, PIECES), ("returning_not_wiped", returning, PIECES),
                              ("others_wiped", tuple(z[:, PIECES:] for z in others), 0), ("returning_wiped", tuple(z[:, PIECES:] for z in returning), 0)):
        for name, right in zip(NAMES, lists(table, day, dials).values()):
            right, sight = right[:, first:], day[2][:, first:]
            world.setdefault(name, {})[title] = [round(float(x), 5) for x in (*by_sight(right, sight, 8), right.mean())]
    out[seed] = world
    print(seed, world["dials"], {n: [round(x, 3) for x in (*world[n]["new"][:3], world[n]["new"][8])] for n in NAMES}, flush=True)
json.dump(out, open(sys.argv[1], "w"), indent=1)
