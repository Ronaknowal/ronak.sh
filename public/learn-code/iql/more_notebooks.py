"""Three larger batches: IQL and the gate at one fixed setting each, 300 other notebooks per batch and size.

python more_notebooks.py           runs them and saves results/more-notebooks.json
python more_notebooks.py report    the table, from the saved results
Added after the results of compare.py were known. The settings are not tuned again.
"""
import sys

import numpy as np
from compare import joined, load, open_notebooks, run, save
from tables import bootstrap

BATCHES = (20000, 30000, 40000)                                  # first seed of each batch
SETTINGS = {"allowed_actions": {"min_share": 0.2}, "iql": {"tau_V": 0.999, "sharpness": 1}}


def report():
    print("300 notebooks per batch. Joined, in %, and allowed actions minus IQL (95% bootstrap interval)")
    for row in load("more-notebooks.json"):
        gate, iql = (joined(row[a]).astype(int) for a in ("allowed_actions", "iql"))
        low, high = 100 * bootstrap(gate - iql)
        print(f"{row['barrels']} barrels, seeds from {row['first_seed']}   allowed actions {100 * gate.mean():5.1f}   IQL {100 * iql.mean():5.1f}"
              f"   difference {100 * (gate - iql).mean():+5.1f} ({low:+.1f} to {high:+.1f})")


if __name__ == "__main__":
    if sys.argv[1:] != ["report"]:
        out = []
        for barrels in (100, 200, 300):
            for first in BATCHES:
                books = open_notebooks(barrels, range(first, first + 300))
                out.append({"barrels": barrels, "first_seed": first, **{arm: run(arm, setting, books) for arm, setting in SETTINGS.items()}})
        save("more-notebooks.json", out)
    report()
