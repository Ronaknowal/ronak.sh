"""Fill rows of the logbook. Usage: python make_tables.py like 0 40  (kinds: like, wavy, straight, relative)"""
import sys, time
from pathlib import Path
import numpy as np
from worlds import make_dataset, score_settings, cheap_look

kind, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rows = {"cv": [], "fresh": [], "look": [], "facts": []}
for number in range(first, last):
    (train, fresh, second), facts = make_dataset("like" if kind == "relative" else kind, number)
    if kind == "relative": train = second  # other rows from the rule of dataset `number`
    seed = 430000 + number if kind == "relative" else number
    cv, error = score_settings(*train, *fresh, seed)
    for key, value in zip(rows, (cv, error, cheap_look(*train, seed), facts)): rows[key].append(value)
out = Path(__file__).parent / "tables"; out.mkdir(exist_ok=True)
np.savez_compressed(out / f"{kind}-{first:03d}-{last:03d}.npz", **{k: np.array(v) for k, v in rows.items()})
print(f"{kind} {first} to {last}: {time.process_time():.0f} s of processor time")
