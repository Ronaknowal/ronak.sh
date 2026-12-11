"""Vector search with a metadata filter: filter after, filter before, or filter during the search.

Run: python filtered_search.py   (needs faiss-cpu and NumPy; tested with FAISS 1.15.0)
Each docstring's metadata is its top-level module. A filter keeps a set of modules covering
about 50%, 10%, 2% or 0.5% of the corpus; every query must return the 10 best eligible documents.
"""
import json

import faiss
import numpy as np

faiss.omp_set_num_threads(1)
K = 10
data = json.load(open("stdlib_docs.json", encoding="utf-8"))
vec = np.load("vectors.npz")
X = vec["docs"].astype(np.float32)
Q = np.vstack([vec["test_query"], vec["val_query"]]).astype(np.float32)
N, d = X.shape
top_module = np.array([doc["module"].split("/")[0].removesuffix(".py") for doc in data["docs"]])

hnsw = faiss.IndexHNSWFlat(d, 16, faiss.METRIC_INNER_PRODUCT)
hnsw.hnsw.efConstruction = 64
hnsw.add(X)
hnsw.hnsw.efSearch = 40


def choose_modules(share, seed):
    """Random modules added until they cover the target share of documents."""
    rng = np.random.default_rng(seed)
    names, counts = np.unique(top_module, return_counts=True)
    chosen, covered = [], 0
    for i in rng.permutation(len(names)):
        if covered + counts[i] <= share * N * 1.15:
            chosen.append(names[i])
            covered += counts[i]
        if covered >= share * N * 0.85:
            break
    return np.isin(top_module, chosen)


def score(found, truth):
    return float(np.mean([len(set(f) & set(t)) / K for f, t in zip(found, truth)]))


print(f"{N:,} docstrings, HNSW M=16 efSearch=40, {len(Q)} queries, k={K}")
print(f"{'eligible':>9} | {'search, then filter':^32} | {'filter during the search':^34} | {'exact':>6}")
print(f"{'':>9} | {'top 10':^15} | {'top 100':^14} | {'efSearch 40':^16} | {'efSearch 400':^15} | {'':>6}")
for share, seed in ((0.5, 1), (0.1, 2), (0.02, 3), (0.005, 4)):
    ok = choose_modules(share, seed)
    eligible = np.flatnonzero(ok)
    S = Q @ X[eligible].T
    truth = eligible[np.argsort(-S, axis=1)[:, :K]]           # exact answer among eligible docs

    post = []
    for depth in (K, 100):                                    # ask for more, then drop the rest
        hnsw.hnsw.efSearch = max(40, depth)
        _, I = hnsw.search(Q, depth)
        kept = [[i for i in row if i >= 0 and ok[i]][:K] for row in I]
        post.append(f"{score(kept, truth):.3f} ({np.mean([len(k) for k in kept]):4.1f})")

    during = []
    selector = faiss.IDSelectorBatch(eligible.astype(np.int64))
    for ef in (40, 400):
        params = faiss.SearchParametersHNSW(sel=selector, efSearch=ef)
        faiss.cvar.hnsw_stats.reset()
        _, I = hnsw.search(Q, K, params=params)
        found = [[i for i in row if i >= 0] for row in I]
        during.append(f"{score(found, truth):.3f} ({faiss.cvar.hnsw_stats.ndis / len(Q):5.0f})")

    print(f"{ok.mean():>8.1%} | {post[0]:^15} | {post[1]:^14} | {during[0]:^16} | {during[1]:^15} | {len(eligible):>6}")
print("search, then filter: recall (results left of 10); filter during: recall (distances computed);")
print("exact: distances computed when scoring every eligible document, recall 1")
