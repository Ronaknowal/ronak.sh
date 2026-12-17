"""Make the museum visit data: 128 training and 128 held-out durations in hours.

Each duration comes from the two-group process in museum_common.py:
60% quick visits (0.75 +/- 0.15 h) and 40% full tours (2.0 +/- 0.3 h).
Rerunning this programme rewrites visits.json with the same numbers.
"""
import json

import numpy as np

from museum_common import HERE, sample_visits, visit_pdf, GRID, DX

rng = np.random.default_rng(2016)
train = np.round(sample_visits(rng, 128), 3)
held_out = np.round(sample_visits(rng, 128), 3)

print("training visits:", len(train), " held-out visits:", len(held_out))
print(f"training mean {train.mean():.3f} h, standard deviation {train.std():.3f} h")
print(f"shortest {train.min():.3f} h, longest {train.max():.3f} h")
print("full tours in training (longer than 1.3 h):", int((train > 1.3).sum()))
print("first eight training visits:", " ".join(f"{v:.3f}" for v in train[:8]))
print(f"area under the process density on the grid: {np.sum(visit_pdf(GRID)) * DX:.6f}")

(HERE / "visits.json").write_text(json.dumps({
    "units": "hours",
    "train": train.tolist(),
    "held_out": held_out.tolist(),
}, indent=1) + "\n")
