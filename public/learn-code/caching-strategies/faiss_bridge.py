"""The semantic lookup with FAISS, and the memory an HNSW index needs per entry.

Run: python faiss_bridge.py   (needs faiss-cpu and NumPy; tested with FAISS 1.15.0)
"""
import json

import faiss
import numpy as np

emb = json.load(open("embeddings.json", encoding="utf-8"))
data = json.load(open("faq_pairs.json", encoding="utf-8"))
S = np.asarray(emb["stored"], dtype=np.float32)
Q = np.asarray(emb["queries"], dtype=np.float32)
ids = [s["id"] for s in data["stored"]]

# Exact search. Inner product equals cosine similarity because the vectors are unit length.
flat = faiss.IndexFlatIP(S.shape[1])
flat.add(S)
scores, rows = flat.search(Q, 1)                       # top-1 for every query

# The from-scratch route: one matrix product and an argmax per row.
mine = Q @ S.T
same_rows = bool((rows[:, 0] == mine.argmax(axis=1)).all())
max_diff = float(np.abs(scores[:, 0] - mine.max(axis=1)).max())
print(f"IndexFlatIP vs matrix product: same nearest entry for all {len(Q)} queries: {same_rows}; "
      f"largest score difference {max_diff:.1e}")
print(f"first query nearest: {ids[rows[0, 0]]} at {scores[0, 0]:.3f}")

# Approximate search: an HNSW graph. Its memory is the vectors plus graph links.
rng = np.random.default_rng(7)
n, d = 20_000, 384
X = rng.standard_normal((n, d)).astype(np.float32)
X /= np.linalg.norm(X, axis=1, keepdims=True)
print()
print(f"HNSW index over {n:,} random unit vectors of dimension {d}:")
for m in (16, 32):
    index = faiss.IndexHNSWFlat(d, m, faiss.METRIC_INNER_PRODUCT)
    index.add(X)
    size = faiss.serialize_index(index).size
    per = size / n
    print(f"  M={m:<3} {size / 1e6:6.1f} MB serialised = {per:6.0f} B per entry "
          f"({d * 4} B vector + {per - d * 4:.0f} B graph)")
    print(f"        projected to 1,000,000 entries: {per * 1e6 / 1e9:.2f} GB")
