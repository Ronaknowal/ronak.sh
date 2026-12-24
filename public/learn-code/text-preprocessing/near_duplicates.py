"""Find every pair of AG News rows that share at least half of their word triples.

Run:  python near_duplicates.py            (prints counts, saves work/pairs.npz)
Rows 0-119999 are the published training file; 120000-127599 are the test file.
"""
import math
import time
from collections import Counter

import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components

from agnews import N_TRAIN, WORK, load_rows
from text_rules import match_key, repair, words

LOWEST = 0.3      # pairs below this are not kept


def shingles(text, k=3):
    w = words(match_key(repair(text)))
    return {" ".join(w[i:i + k]) for i in range(len(w) - k + 1)}


def similar_pairs(sets, lowest):
    """Exact search. Two sets with Jaccard >= t must share one of their rarest items,
    so only the rare part of each set goes into the index (prefix filtering)."""
    count = Counter(s for x in sets for s in x)
    order = {s: i for i, s in enumerate(sorted(count, key=lambda s: (count[s], s)))}
    ranked = [np.array(sorted(order[s] for s in x), dtype=np.int64) for x in sets]
    size = np.array([len(x) for x in ranked])
    rare = [r[:len(r) - math.ceil(lowest * len(r)) + 1] if len(r) else r for r in ranked]

    def matrix(rows):
        ends = np.cumsum([0] + [len(r) for r in rows])
        return csr_matrix((np.ones(ends[-1], np.int32), np.concatenate(rows), ends),
                          shape=(len(rows), len(order)))

    index, full = matrix(rare), matrix(ranked)
    index_t = index.T.tocsr()
    left, right, score = [], [], []
    checked = 0
    for start in range(0, len(sets), 2000):
        near = (index[start:start + 2000] @ index_t).tocoo()
        a, b = near.row + start, near.col
        keep = a < b
        a, b = a[keep], b[keep]
        checked += len(a)
        for i in range(0, len(a), 200_000):
            p, q = a[i:i + 200_000], b[i:i + 200_000]
            shared = np.asarray(full[p].multiply(full[q]).sum(1)).ravel()
            j = shared / (size[p] + size[q] - shared)
            ok = j >= lowest
            left.append(p[ok]); right.append(q[ok]); score.append(j[ok])
    return np.concatenate(left), np.concatenate(right), np.concatenate(score), checked


def groups_at(a, b, j, threshold, n):
    use = j >= threshold
    graph = csr_matrix((np.ones(use.sum()), (a[use], b[use])), shape=(n, n))
    return connected_components(graph, directed=False)[1]


if __name__ == "__main__":
    started = time.time()
    text, label = load_rows()
    n = len(text)
    raw = Counter(text)
    key = Counter(" ".join(words(match_key(repair(t)))) for t in text[:N_TRAIN])
    print(f"rows: {N_TRAIN} training, {n - N_TRAIN} test")
    print(f"exact repeats of the raw text, all rows: {sum(c - 1 for c in raw.values())}")
    print(f"training repeats after repair + match key + words only: {sum(c - 1 for c in key.values())}")

    sets = [shingles(t) for t in text]
    a, b, j, checked = similar_pairs(sets, LOWEST)
    np.savez(WORK / "pairs.npz", a=a, b=b, j=j)
    print(f"candidate pairs checked: {checked:,} of {n * (n - 1) // 2:,} possible")
    print(f"pairs with Jaccard >= {LOWEST}: {len(j):,}\n")

    crossing = (a < N_TRAIN) & (b >= N_TRAIN)
    best = np.zeros(n)
    np.maximum.at(best, b[crossing], j[crossing])
    best = best[N_TRAIN:]
    print("Jaccard at least   test rows with a match in training   share")
    for t in (0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0):
        hit = int((best >= t).sum())
        print(f"{t:16.1f}   {hit:36d}   {100 * hit / len(best):4.1f}%")

    print("\nthreshold   groups of 2 or more   rows in them   largest group")
    for t in (0.3, 0.4, 0.5, 0.6, 0.7):
        size = np.bincount(groups_at(a, b, j, t, n))
        big = size[size > 1]
        print(f"{t:9.1f}   {len(big):19d}   {big.sum():12d}   {big.max():13d}")
    print(f"\nseconds: {time.time() - started:.0f}")
