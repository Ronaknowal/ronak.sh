"""Where do the new digits land in feature space? A two-dimensional map.

Keep this file beside transfer-experiments.py and digits-400.csv. It rebuilds the
seed-1 source model exactly as the main experiment does, then computes the 16
features of every target training and validation image twice: with the random
backbone the model started from and with the backbone learned on digits 0-4.

Sixteen numbers cannot be drawn directly, so each backbone's codes are projected
onto their own first two principal components, fitted on the 40 target training
codes only. The map is a shadow: distances in it are not the 16-number distances
the nearest-mean test uses. Target test rows are never read. It was run with Python 3.12.8,
NumPy 2.4.4 and PyTorch 2.6.0; feature-map.json records the versions:

    python feature-map.py
"""
import copy
import importlib.util
import json
from pathlib import Path

import numpy as np
import torch
from torch import nn

directory = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("transfer_experiments",
                                              directory / "transfer-experiments.py")
tx = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tx)

data = np.genfromtxt(directory / "digits-400.csv", delimiter=",", names=True, dtype=np.int64)
pixels = torch.tensor(np.column_stack([data[f"pixel_{i}"] for i in range(64)]),
                      dtype=torch.float32) / 16
groups = {int(d): np.flatnonzero(data["digit"] == d) for d in range(10)}
source_rows = np.concatenate([groups[d][:30] for d in range(5)])
train_rows = np.concatenate([groups[d][:8] for d in range(5, 10)])
valid_rows = np.concatenate([groups[d][8:20] for d in range(5, 10)])
train_digit = data["digit"][train_rows]
valid_digit = data["digit"][valid_rows]

torch.manual_seed(1)
random_backbone = tx.Backbone()
source = tx.Classifier(copy.deepcopy(random_backbone), nn.Linear(16, 5))
tx.fit(source, pixels[source_rows], torch.tensor(data["digit"][source_rows]),
       torch.optim.Adam(source.parameters(), lr=.01), steps=400)


def project(backbone):
    with torch.no_grad():
        train = backbone(pixels[train_rows]).numpy().astype(np.float64)
        valid = backbone(pixels[valid_rows]).numpy().astype(np.float64)
    centre = train.mean(0)
    _, singular, directions = np.linalg.svd(train - centre, full_matrices=False)
    axes = directions[:2]
    # Fix each axis's sign so the map does not depend on the SVD routine's choice.
    for i in range(2):
        if axes[i][np.argmax(np.abs(axes[i]))] < 0:
            axes[i] = -axes[i]
    shown = (singular[:2] ** 2).sum() / (singular ** 2).sum()
    means = {int(d): train[train_digit == d].mean(0) for d in range(5, 10)}
    gap = float(np.linalg.norm(means[5] - means[9]))
    spread = float(np.mean([np.linalg.norm(row - means[d]) for row, d in zip(train, train_digit)]))
    nearest = np.argmin(((valid[:, None, :] - np.stack([means[d] for d in range(5, 10)])) ** 2).sum(2), 1)
    return {
        "nearest_mean_correct_of_60": int((nearest + 5 == valid_digit).sum()),
        "variance_shown": round(float(shown), 4),
        "five_nine_mean_distance": round(gap, 4),
        "mean_distance_to_own_mean": round(spread, 4),
        "validation": [{"digit": int(d), "x": round(float(p[0]), 4), "y": round(float(p[1]), 4)}
                       for d, p in zip(valid_digit, (valid - centre) @ axes.T)],
        "means": [{"digit": d, "x": round(float(p[0]), 4), "y": round(float(p[1]), 4)}
                  for d, p in ((d, (means[d] - centre) @ axes.T) for d in range(5, 10))],
    }


report = {"versions": {"torch": torch.__version__, "numpy": np.__version__}, "seed": 1,
          "random_backbone": project(random_backbone),
          "learned_backbone": project(source.backbone)}
for name in ("random_backbone", "learned_backbone"):
    view = report[name]
    print(name, "nearest-mean correct", view["nearest_mean_correct_of_60"], "of 60",
          "| variance shown", view["variance_shown"],
          "| 5-to-9 mean distance", view["five_nine_mean_distance"],
          "| average distance to own mean", view["mean_distance_to_own_mean"])
(directory / "feature-map.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
