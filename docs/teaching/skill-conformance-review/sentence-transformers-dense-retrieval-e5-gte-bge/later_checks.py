"""python -B later_checks.py WORK : numbers added after closure round 1. Reads test_ranks.csv and pairs.json; no model.

Full-precision differences, the interval over source files (as in evaluate.py), the same interval when the three
trainings are drawn again too, results by library and seed, and the share of a summary's words in its own passage.
"""
import csv
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../../..", "public/learn-code/sentence-transformers")))
from build_pairs import norm  # noqa: E402

rows = list(csv.DictReader(open(os.path.join(HERE, "test_ranks.csv"))))
files = np.array([int(r["file number"]) for r in rows])
package = np.array([r["package"] for r in rows])
n = files.max() + 1
pick = np.random.default_rng(0).integers(n, size=(10_000, n))
weight = np.bincount(files)[pick].sum(1)
runs = np.random.default_rng(1).integers(3, size=(10_000, 3))


def column(name):
    return np.array([np.mean([1 / float(v) if float(v) <= 10 else 0 for v in r[name].split("/")]) for r in rows])


arms = {a: np.array([column(f"then {a} {s} shared") for s in range(3)]) for a in ("random", "bm25", "mined")}
arms["BM25 search"] = column("BM25 search shared")[None]
for a, b in (("mined", "random"), ("bm25", "random"), ("mined", "bm25"), ("mined", "BM25 search")):
    d = arms[a] - arms[b]
    means = np.array([np.bincount(files, x, n)[pick].sum(1) / weight for x in d])
    over_files = np.quantile(means.mean(0), [0.025, 0.975])
    over_both = np.quantile(means[runs.T, np.arange(10_000)].mean(0), [0.025, 0.975])
    print(f"{a} - {b}: {d.mean():+.6f}  files {over_files.round(6)}  files and trainings {over_both.round(4)}  by seed {d.mean(1).round(4)}")
    for p in ("sklearn", "networkx", "numpy"):
        print(f"   {p:<9}{d[:, package == p].mean():+.4f}  by seed {d[:, package == p].mean(1).round(4)}")

pairs = json.load(open(os.path.join(sys.argv[1], "pairs.json"), encoding="utf8"))
for part in ("validation", "test"):
    first = {norm(r["query"]): r for r in reversed(pairs[part])}.values()  # each summary once, at its first row, as in evaluate.py
    share = [len(set(norm(r["query"]).split()) & set(norm(r["passage"]).split())) / len(set(norm(r["query"]).split())) for r in first]
    print(f"{part}: {np.mean(share):.1%} of a summary's words are in its own passage ({len(share)} summaries)")
