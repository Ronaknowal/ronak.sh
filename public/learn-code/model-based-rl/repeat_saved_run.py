"""Does our copy of many_sac.py, with one update per step, repeat a saved run of the SAC lesson?

Needs the SAC lesson's folder beside this one (../sac/runs). Compares the first 3,000 of 8,000
steps of ten runs, which is where learning begins and any difference would grow. About a minute.
"""
import json
from pathlib import Path

import numpy as np

from many_sac import train_many
from sac import Settings

saved = json.loads((Path(__file__).parent / "../sac/runs/pendulum-r0.1-tauto-0.001-1000-10.json").read_text())
ours = train_many("pendulum", Settings(gamma=0.99, step=0.001), saved["seeds"], 8000, 1000,
                  reward_times=0.1, stop_after=3000)
for name in ("evaluation", "drawn", "entropy", "temperature", "level"):
    old = np.array(saved[name])[:, :3]
    new = np.array([[float(f"{x:.5g}") for x in row] for row in ours[name].T.tolist()])
    print(f"{name:12s} largest difference in {old.size} saved numbers: {np.abs(new - old).max():g}")
