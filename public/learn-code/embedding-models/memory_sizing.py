"""How much memory and money a vector index needs, and a check of the formula against FAISS.

Run: python memory_sizing.py   (needs faiss-cpu and NumPy for the check; tested with FAISS 1.15.0)
"""
import faiss
import numpy as np

faiss.omp_set_num_threads(1)


def hnsw_link_bytes(M):
    """Expected bytes of neighbour ids per vector: 2M on layer 0, M on each higher layer.
    With mL = 1/ln M a vector reaches layer l with probability M**-l, so the expected
    number of higher layers is 1/M + 1/M**2 + ... = 1/(M-1). Ids are 4-byte integers."""
    return 4 * (2 * M + M / (M - 1))


# Check the link formula against a real FAISS index on 20,000 random unit vectors.
n, d, M = 20_000, 384, 16
X = np.random.default_rng(0).standard_normal((n, d)).astype(np.float32)
X /= np.linalg.norm(X, axis=1, keepdims=True)
index = faiss.IndexHNSWFlat(d, M, faiss.METRIC_INNER_PRODUCT)
index.add(X)
measured = faiss.serialize_index(index).size / n - 4 * d
print(f"FAISS HNSW, M={M}, {n:,} vectors: {measured:.1f} bytes per vector besides the vector itself")
print(f"  formula 4(2M + M/(M-1)) = {hnsw_link_bytes(M):.1f} bytes of links; "
      f"the rest is per-vector bookkeeping (level and offsets)")

# A corpus of 100 million chunks with 768-dimensional embeddings.
N, d = 100_000_000, 768
GB = 1e9
rows = [
    ("float32 vectors", N * d * 4),
    ("float16 vectors", N * d * 2),
    ("int8 (scalar quantised)", N * d * 1),
    ("PQ codes, 96 bytes", N * 96),
    ("binary, 1 bit per dimension", N * d / 8),
    (f"HNSW links, M={M}", N * hnsw_link_bytes(M)),
    ("IVF list ids, 8 bytes", N * 8),
]
print(f"\n{N:,} vectors of dimension {d}:")
for name, b in rows:
    print(f"  {name:<28} {b / GB:8.1f} GB")
print(f"  float32 + HNSW links        {(N * d * 4 + N * hnsw_link_bytes(M)) / GB:8.1f} GB")
print(f"  PQ codes + IVF ids          {(N * 96 + N * 8) / GB:8.1f} GB (full vectors kept on disk for rescoring)")

# Embedding cost: tokens times the price per million tokens.
tokens_per_chunk, price = 500, 0.02
total_tokens = N * tokens_per_chunk
print(f"\nembedding {N:,} chunks of {tokens_per_chunk} tokens = {total_tokens:.1e} tokens; "
      f"at ${price:.2f} per million tokens: ${total_tokens / 1e6 * price:,.0f}")
