"""python export_days.py out.js world : the first four test days of a world, with drawings, for the lab."""
import json
import sys

import numpy as np

from glyphs import make_glyphs
from laundry import SIGNS, choose_dials, days, likeness, world_table

seed = int(sys.argv[2])
table, pictures = world_table(seed), make_glyphs(seed).flat()
dials, day = choose_dials(table), days(np.random.default_rng(77), SIGNS["test"], 600)
like = likeness(table, day[0][:4])
ink = lambda row: "".join(f"{int(round(min(1, max(0, x)) * 15)):x}" for x in pictures[row])
page = {"dials": {"cut": dials["cut"], "curve": [round(float(x), 4) for x in dials["dial"][0]], "power": dials["dial"][1]},
        "days": [{"basket": day[1][d].tolist(), "sight": day[2][d].tolist(), "like": [[round(float(like[d, t, i]), 3) for i in range(t)] for t in range(25)],
                  "ink": [ink(r) for r in day[0][d]]} for d in range(4)]}
open(sys.argv[1], "w", newline="\n").write(f"/* Made by export_days.py: the first four test days of glyph world {seed}. */\nexport default " + json.dumps(page, separators=(",", ":")) + ";\n")
