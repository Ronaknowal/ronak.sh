"""Why did some learners with a counting notebook keep pushing the hedge, although it opens only 1 time in 10?

Repeats those runs of dyna.py (more than 1,000 pushes, never good) and looks into their notebooks. A minute.
"""
import json
from pathlib import Path

import numpy as np

from dyna import learn
from maze import BEFORE, RIGHT, SHUT, plan, walk

run = json.loads((Path(__file__).parent / "results" / "maze-gate-counts.json").read_text())
runs = [i for i in range(100) if run["good"][i] < 0 and run["pushes"][i] > 1000]
checks, _, moved = learn("counts", 50, np.full(len(runs), run["alpha"]), np.full(len(runs), run["epsilon"]),
                         [run["seeds"][i] for i in runs], run["steps"], 0.1)
assert np.allclose(checks[-1], [run["checks"][i][-1] for i in runs], atol=1e-4), "not the saved runs"
chance = moved[:, BEFORE, RIGHT, 1] / moved[:, BEFORE, RIGHT].sum(1)
way = walk(plan(SHUT)[1])
line = [(s, [a for a in range(4) if SHUT[s, a] == t][0]) for s, t in zip(way, way[1:])]
missing = np.array([sum(moved[k, s, a].sum() == 0 for s, a in line) for k in range(len(runs))])
print(f"{len(runs)} runs; chance that the hedge opens, by their counts: {chance.min():.3f} to {chance.max():.3f}")
print(f"lines of the shortest way (16) that were never written: at least {missing.min()}, median {np.median(missing):.0f}, at most {missing.max()}")
