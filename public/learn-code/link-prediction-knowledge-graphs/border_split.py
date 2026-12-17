"""Hide some borders, score every country pair from the rest, and measure how
leakage changes the result.

Needs NumPy only. Run next to geography-kg.json:  python border_split.py
"""
import json
from itertools import combinations
from pathlib import Path

import numpy as np

data = json.loads((Path(__file__).parent / "geography-kg.json").read_text(encoding="utf-8"))
names = [c["name"] for c in data["countries"]]
index = {name: i for i, name in enumerate(names)}
n = len(names)
edges = [tuple(sorted((index[a], index[b]))) for a, b in data["borders"]]


def adjacency(pairs):
    """Symmetric 0/1 matrix: an undirected border is stored in both directions."""
    A = np.zeros((n, n))
    for u, v in pairs:
        A[u, v] = A[v, u] = 1.0
    return A


def split_edges(pairs, n_val, n_test, seed):
    """Shuffle undirected edges, then cut. Each border goes to exactly one split."""
    order = np.random.default_rng(seed).permutation(len(pairs))
    shuffled = [pairs[i] for i in order]
    return shuffled[n_val + n_test:], shuffled[:n_val], shuffled[n_val:n_val + n_test]


def scores(A):
    """Four classic pair scores computed from a graph A (n x n)."""
    degree = A.sum(1)
    common = A @ A                                    # common neighbours of u and v
    weight = np.where(degree > 1, 1 / np.log(np.maximum(degree, 2)), 0.0)
    adamic_adar = A @ np.diag(weight) @ A             # rare shared neighbours count more
    attachment = np.outer(degree, degree)             # product of degrees
    paths = 0.1 * A + 0.01 * A @ A + 0.001 * A @ A @ A  # walks of 1, 2 and 3 steps (Katz)
    return {"common neighbours": common, "Adamic-Adar": adamic_adar,
            "degree product": attachment, "walks up to 3": paths}


def auc(pos, neg):
    """Chance that a random hidden border outscores a random non-border; ties count 1/2."""
    pos, neg = np.asarray(pos)[:, None], np.asarray(neg)[None, :]
    return float(((pos > neg) + 0.5 * (pos == neg)).mean())


def hits(pos, neg, k):
    """Share of hidden borders ranked in the top k against all non-borders (ties: mean position)."""
    neg = np.asarray(neg)
    ranks = [1 + (neg > p).sum() + 0.5 * (neg == p).sum() for p in pos]
    return float(np.mean([r <= k for r in ranks]))


train, val, test = split_edges(edges, n_val=3, n_test=6, seed=7)
non_edges = [p for p in combinations(range(n), 2) if p not in set(edges)]
print("countries:", n, "borders:", len(edges), "non-borders:", len(non_edges))
print("train / validation / test borders:", len(train), len(val), len(test))
print("test borders:", ", ".join(f"{names[u]}-{names[v]}" for u, v in test))
saved = {"countries": names, "train": train, "validation": val, "test": test}
(Path(__file__).parent / "border-split.json").write_text(json.dumps(saved), encoding="utf-8")

graphs = {"training graph only": adjacency(train), "test borders left in": adjacency(edges)}
for label, A in graphs.items():
    print(f"\nscores read from the {label}")
    for name, S in scores(A).items():
        pos = [S[u, v] for u, v in test]
        neg = [S[u, v] for u, v in non_edges]
        print(f"  {name:18s} AUC {auc(pos, neg):.3f}  Hits@10 {hits(pos, neg, 10):.3f}")

S = scores(adjacency(train))["common neighbours"]
print("\ncommon neighbours of each test border in the training graph:",
      [int(S[u, v]) for u, v in test])

# A second mistake: split the two directions of each border separately.
directed = [(u, v) for u, v in edges] + [(v, u) for u, v in edges]
order = np.random.default_rng(7).permutation(len(directed))
d_test = [directed[i] for i in order[:12]]
d_train = set(directed[i] for i in order[18:])
reverse_seen = sum((v, u) in d_train for u, v in d_test)
print(f"\ndirections split apart: {reverse_seen} of {len(d_test)} test copies have their reverse in training")
lookup_pos = [float((v, u) in d_train) for u, v in d_test]
lookup_neg = [0.0 for _ in non_edges]
print(f"  'is the reverse a training edge?' AUC {auc(lookup_pos, lookup_neg):.3f}")
