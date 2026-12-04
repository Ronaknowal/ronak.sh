"""Recompute every number in the changed practice tasks 1, 7, 12, 15, 17 and 18.

Run from the repository root with `python -B docs/teaching/skill-conformance-review/k-means-hierarchical-clustering/practice-check.py`.
Tasks 12, 15, 17 and 18 call the published answer helper; tasks 1 and 7 are computed here.
"""
import math
import sys
from pathlib import Path

import numpy as np
from sklearn.metrics import adjusted_rand_score

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "public/learn-code/k-means-hierarchical-clustering"))
import clustering_transfer as cases  # noqa: E402

# Task 1: rows 0,1,6,8 from centers 0,1, lower-index ties.
rows, centers, trace = np.array([0.0, 1.0, 6.0, 8.0]), np.array([0.0, 1.0]), []
for _ in range(4):
    labels = np.argmin((rows[:, None] - centers[None, :]) ** 2, axis=1)
    before = float(((rows - centers[labels]) ** 2).sum())
    centers = np.array([rows[labels == j].mean() for j in range(2)])
    after = float(((rows - centers[labels]) ** 2).sum())
    trace.append((labels.tolist(), before, centers.tolist(), after))
assert trace[0] == ([0, 1, 1, 1], 74.0, [0.0, 5.0], 26.0)
assert trace[1][0] == [0, 0, 1, 1] and trace[1][2] == [0.5, 7.0] and trace[1][3] == 2.5
assert trace[2][0] == [0, 0, 1, 1] and trace[2][2] == [0.5, 7.0]
assert (centers[0] + centers[1]) / 2 == 3.75

# Task 7: a renaming is the same partition.
assert adjusted_rand_score([0, 1, 2, 2], [2, 0, 1, 1]) == 1.0
assert sum(a == b for a, b in zip([0, 1, 2, 2], [2, 0, 1, 1])) == 0

# Task 12.
moved, tied = cases.refresh_bound(6.5), cases.refresh_bound(6.0)
assert (moved["lower"], moved["half_separation"], moved["skip"], moved["exact_candidate"], moved["winner"]) == (0.5, 1.25, True, 1.5, 1)
assert (tied["lower"], tied["half_separation"], tied["skip"], tied["exact_candidate"], tied["winner"]) == (0.0, 1.0, False, 1.0, 0)

# Task 15.
scores = cases.diagnose_scores()
assert math.isclose(scores["point_silhouettes"][1], -0.7) and scores["zero_log_stopped"]
assert scores["neighbor_tests"] == [False, False, True] and scores["selected_k"] == 3

# Task 17.
limits = cases.summary_limits()
assert limits["whole_entry_cost"] == 26 and limits["stable_offset_scatter"] == 2 and limits["raw_offset_scatter"] == 0
assert np.spacing(2e18) == 256
root = limits["tree"]["root"]["entries"]
assert [entry["count"] for entry in root] == [3, 1]
assert [e["mean"] for e in root[0]["child"]["entries"]] == [[1.0], [5.0]] and root[1]["child"]["entries"][0]["mean"] == [12.0]
assert math.isclose(math.sqrt(np.var([4, 6, 12])), 3.399346, rel_tol=1e-6) and np.var([1, 4]) == 2.25

# Task 18.
routing = cases.routing_error()
assert routing["lists"] == [[2], [1], [0, 3]]
assert routing["one_list"]["ids"] == [1] and routing["two_lists"]["ids"] == [0] and routing["two_lists"]["candidate_count"] == 3
assert [round(v, 9) for v in routing["lengths"]] == [1.9, 0.3]
print("practice numbers recomputed: tasks 1, 7, 12, 15, 17, 18 pass")
