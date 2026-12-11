"""The same indexes with FAISS: recall@10, query time and memory.

Run: python faiss_bench.py   (needs faiss-cpu and NumPy; tested with FAISS 1.15.0; about 3 minutes)
Part 1 uses the 6,521 docstring vectors from vectors.npz. Part 2 uses synthetic clustered unit
vectors with a similar low-dimensional structure, because 6,521 vectors are too few for query times to matter. Writes ann_bench.json.
Query times depend on the machine and its load; they vary from run to run.
"""
import json
import time

import faiss
import numpy as np

faiss.omp_set_num_threads(1)          # one thread: build is repeatable and times are per core
K = 10


def recall(found, truth):
    return float(np.mean([len(set(f) & set(t)) / K for f, t in zip(found, truth)]))


def timed_search(index, Q):
    """Search one query at a time, as an online service would; return ids and median ms."""
    ids, times = [], []
    for q in Q:
        t0 = time.perf_counter()
        _, I = index.search(q[None, :], K)
        times.append(time.perf_counter() - t0)
        ids.append(I[0])
    return np.array(ids), 1000 * float(np.median(times))


def size_mb(index):
    return faiss.serialize_index(index).size / 1e6


# Part 1: real sentence vectors.
vec = np.load("vectors.npz")
X = vec["docs"].astype(np.float32)
Q = np.vstack([vec["test_query"], vec["val_query"]]).astype(np.float32)
N, d = X.shape
flat = faiss.IndexFlatIP(d)
flat.add(X)
truth, ms = timed_search(flat, Q)
print(f"Part 1: {N:,} docstring vectors, d={d}, {len(Q)} queries")
print(f"  {'IndexFlatIP':<22} recall 1.000  {ms:6.3f} ms  {size_mb(flat):6.2f} MB")

ivf = faiss.IndexIVFFlat(faiss.IndexFlatIP(d), d, 64, faiss.METRIC_INNER_PRODUCT)
ivf.train(X)
ivf.add(X)
for nprobe in (1, 4, 16):
    ivf.nprobe = nprobe
    I, ms = timed_search(ivf, Q)
    print(f"  {'IVF64,Flat nprobe=' + str(nprobe):<22} recall {recall(I, truth):.3f}  {ms:6.3f} ms  {size_mb(ivf):6.2f} MB")

for m in (24, 48):
    pq = faiss.IndexPQ(d, m, 8, faiss.METRIC_INNER_PRODUCT)
    pq.train(X)
    pq.add(X)
    I, ms = timed_search(pq, Q)
    print(f"  {'PQ' + str(m) + 'x8':<22} recall {recall(I, truth):.3f}  {ms:6.3f} ms  {size_mb(pq):6.2f} MB")

hnsw = faiss.IndexHNSWFlat(d, 16, faiss.METRIC_INNER_PRODUCT)
hnsw.hnsw.efConstruction = 64
hnsw.add(X)
for ef in (10, 40, 160):
    hnsw.hnsw.efSearch = ef
    I, ms = timed_search(hnsw, Q)
    print(f"  {'HNSW16 efSearch=' + str(ef):<22} recall {recall(I, truth):.3f}  {ms:6.3f} ms  {size_mb(hnsw):6.2f} MB")


# Part 2: synthetic clustered unit vectors at a size where search time matters.
def clustered(n, d, clusters, rng, hidden=32):
    """Unit vectors with structure like text embeddings: clustered points in 32 hidden
    dimensions, mapped into d dimensions by one fixed random matrix, plus a little noise."""
    A = np.random.default_rng(42).standard_normal((hidden, d)).astype(np.float32) / np.sqrt(hidden)
    centres = np.random.default_rng(43).standard_normal((clusters, hidden)).astype(np.float32)
    Z = centres[rng.integers(clusters, size=n)] + 0.6 * rng.standard_normal((n, hidden)).astype(np.float32)
    V = Z @ A + 0.05 * rng.standard_normal((n, d)).astype(np.float32)
    return V / np.linalg.norm(V, axis=1, keepdims=True)


rng = np.random.default_rng(0)
N2, d2, nq = 100_000, 384, 300
X2 = clustered(N2, d2, 200, rng)
Q2 = clustered(nq, d2, 200, np.random.default_rng(1))
bench = {"n": N2, "d": d2, "queries": nq, "series": {}}
flat2 = faiss.IndexFlatIP(d2)
flat2.add(X2)
truth2, ms = timed_search(flat2, Q2)
bench["series"]["flat"] = [{"setting": "exact", "recall": 1.0, "ms": ms, "mb": size_mb(flat2)}]
print(f"\nPart 2: {N2:,} synthetic clustered vectors, d={d2}, {nq} queries")
print(f"  {'IndexFlatIP':<24} recall 1.000  {ms:7.3f} ms  {size_mb(flat2):7.1f} MB")


def sweep(name, index, knob, values, label):
    bench["series"][name] = []
    for v in values:
        knob(v)
        I, ms = timed_search(index, Q2)
        r = recall(I, truth2)
        bench["series"][name].append({"setting": f"{label}={v}", "recall": r, "ms": ms, "mb": size_mb(index)})
        print(f"  {name + ' ' + label + '=' + str(v):<24} recall {r:.3f}  {ms:7.3f} ms  {size_mb(index):7.1f} MB")


ivf2 = faiss.IndexIVFFlat(faiss.IndexFlatIP(d2), d2, 1024, faiss.METRIC_INNER_PRODUCT)
ivf2.train(X2)
ivf2.add(X2)
sweep("IVF1024", ivf2, lambda v: setattr(ivf2, "nprobe", v), (1, 4, 16, 64), "nprobe")

ivfpq = faiss.IndexIVFPQ(faiss.IndexFlatIP(d2), d2, 1024, 48, 8, faiss.METRIC_INNER_PRODUCT)
ivfpq.train(X2)
ivfpq.add(X2)
sweep("IVF1024,PQ48", ivfpq, lambda v: setattr(ivfpq, "nprobe", v), (1, 4, 16, 64), "nprobe")

hnsw2 = faiss.IndexHNSWFlat(d2, 16, faiss.METRIC_INNER_PRODUCT)
hnsw2.hnsw.efConstruction = 64
t0 = time.perf_counter()
hnsw2.add(X2)
build = time.perf_counter() - t0
sweep("HNSW16", hnsw2, lambda v: setattr(hnsw2.hnsw, "efSearch", v), (10, 20, 40, 80, 160), "efSearch")
print(f"  HNSW16 build: {build:.0f} s on one thread")

# Flat search time grows linearly with N; HNSW time grows far more slowly.
print("\nquery time against corpus size (efSearch=40 for HNSW):")
bench["scaling"] = []
for n in (12_500, 25_000, 50_000, 100_000):
    f, h = faiss.IndexFlatIP(d2), faiss.IndexHNSWFlat(d2, 16, faiss.METRIC_INNER_PRODUCT)
    f.add(X2[:n])
    h.hnsw.efConstruction = 64
    h.add(X2[:n])
    h.hnsw.efSearch = 40
    t_ids, f_ms = timed_search(f, Q2)
    h_ids, h_ms = timed_search(h, Q2)
    r = recall(h_ids, t_ids)
    bench["scaling"].append({"n": n, "flat_ms": f_ms, "hnsw_ms": h_ms, "hnsw_recall": r})
    print(f"  N={n:>7,}: flat {f_ms:6.3f} ms, HNSW {h_ms:6.3f} ms (recall {r:.3f})")

json.dump(bench, open("ann_bench.json", "w"), indent=1)
