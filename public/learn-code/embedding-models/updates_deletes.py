"""Updating and deleting vectors: which FAISS indexes can remove, and the tombstone pattern.

Run: python updates_deletes.py   (needs faiss-cpu and NumPy; tested with FAISS 1.15.0)
"""
import json

import faiss
import numpy as np

faiss.omp_set_num_threads(1)
data = json.load(open("stdlib_docs.json", encoding="utf-8"))
vec = np.load("vectors.npz")
X = vec["docs"].astype(np.float32)
q = vec["test_query"][0:1].astype(np.float32)
N, d = X.shape
ids = np.arange(N, dtype=np.int64)

flat = faiss.IndexIDMap2(faiss.IndexFlatIP(d))
ivf = faiss.IndexIVFFlat(faiss.IndexFlatIP(d), d, 64, faiss.METRIC_INNER_PRODUCT)
ivf.train(X)
ivf.nprobe = 64                                           # all cells: exact, so only removal differs
hnsw = faiss.IndexHNSWFlat(d, 16, faiss.METRIC_INNER_PRODUCT)
for index in (flat, ivf):
    index.add_with_ids(X, ids)
hnsw.add(X)

_, before = flat.search(q, 3)
gone = before[0][:1]                                     # delete the best match
print(f"best match for the query: doc {gone[0]} ({data['docs'][gone[0]]['name']})")
for name, index in (("IndexIDMap2(Flat)", flat), ("IndexIVFFlat", ivf), ("IndexHNSWFlat", hnsw)):
    try:
        removed = index.remove_ids(gone)
        _, after = index.search(q, 3)
        print(f"  {name:<18} remove_ids removed {removed}; top 3 now {after[0].tolist()}")
    except RuntimeError as err:
        print(f"  {name:<18} remove_ids failed: {str(err).split(':')[-1].strip()}")

# Tombstones: keep a set of deleted ids and exclude them at search time; rebuild later.
deleted = np.zeros(N, dtype=bool)
deleted[gone] = True
allowed = faiss.IDSelectorNot(faiss.IDSelectorBatch(np.flatnonzero(deleted).astype(np.int64)))
_, I = hnsw.search(q, 3, params=faiss.SearchParametersHNSW(sel=allowed, efSearch=40))
print(f"  IndexHNSWFlat with a tombstone filter: top 3 {I[0].tolist()} "
      f"(the vector and its links stay in the graph)")

# An update is a delete plus an insert: the edited text gets a new vector under the same id.
new_vector = X[before[0][1]:before[0][1] + 1]            # the edited text gets a different vector
flat.remove_ids(np.array([7], dtype=np.int64))
flat.add_with_ids(new_vector, np.array([7], dtype=np.int64))
print(f"\nupdated id 7 in the flat index: still {flat.ntotal:,} vectors (one was deleted above); "
      f"stored vector now equals the new one: {bool(np.allclose(flat.reconstruct(7), new_vector[0]))}")
