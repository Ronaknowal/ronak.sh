"""Exact search, IVF, product quantisation and HNSW from scratch, on real sentence vectors.

Run: python ann_scratch.py   (NumPy only; about two minutes; needs vectors.npz)
Corpus: 6,521 standard-library docstrings. Queries: the 689 held-out summary lines.
Every method is scored by recall@10 against exact search.
"""
import heapq
import math

import numpy as np

vec = np.load("vectors.npz")
X = vec["docs"].astype(np.float32)                                     # (N, 384) unit rows
Qs = np.vstack([vec["test_query"], vec["val_query"]]).astype(np.float32)
N, d = X.shape
K_NN = 10


# --- Exact search: one matrix product, then the k largest scores per row. ---------------------
def exact_top_k(Q, X, k):
    S = Q @ X.T                                                        # (queries, N) cosines
    top = np.argpartition(-S, k, axis=1)[:, :k]                        # k best, unordered: O(N)
    order = np.argsort(-np.take_along_axis(S, top, 1), axis=1)
    return np.take_along_axis(top, order, 1)


truth = exact_top_k(Qs, X, K_NN)


def recall(found):
    return np.mean([len(set(f) & set(t)) / K_NN for f, t in zip(found, truth)])


print(f"corpus {N:,} x {d}, {len(Qs)} queries; exact search scores all {N:,} vectors per query")


# --- k-means, shared by IVF (one codebook) and PQ (one per sub-space). -------------------------
def kmeans(V, k, iters=20, seed=0):
    rng = np.random.default_rng(seed)
    C = V[rng.choice(len(V), k, replace=False)].copy()
    for _ in range(iters):
        # squared distance = |v|^2 - 2 v.c + |c|^2; |v|^2 is the same for every centroid
        assign = np.argmin(-2 * V @ C.T + (C * C).sum(1), axis=1)
        for j in range(k):
            members = V[assign == j]
            if len(members):
                C[j] = members.mean(0)
    return C, assign


# --- IVF: cluster the corpus, scan only the n_probe nearest cells. ------------------------------
K_CELLS = 64
centroids, cell_of = kmeans(X, K_CELLS)
cells = [np.flatnonzero(cell_of == j) for j in range(K_CELLS)]
print(f"\nIVF with {K_CELLS} cells (sizes {min(map(len, cells))} to {max(map(len, cells))})")
for n_probe in (1, 2, 4, 8, 16):
    probe = np.argsort(-(Qs @ centroids.T), axis=1)[:, :n_probe]      # nearest cells by centroid
    found, scanned = [], 0
    for q, cs in zip(Qs, probe):
        ids = np.concatenate([cells[c] for c in cs])
        scanned += len(ids)
        found.append(ids[np.argsort(-(X[ids] @ q))[:K_NN]])
    print(f"  n_probe={n_probe:>2}: recall@10 {recall(found):.3f}, scans {scanned / len(Qs) / N:5.1%} of the corpus")


# --- Product quantisation with asymmetric distance computation (ADC). ---------------------------
def pq_train_encode(X, m, k=256):
    sub = d // m
    books, codes = [], np.empty((len(X), m), dtype=np.uint8)
    for j in range(m):
        C, assign = kmeans(X[:, j * sub:(j + 1) * sub], k, iters=15, seed=j)
        books.append(C)
        codes[:, j] = assign
    return books, codes


def pq_search(q, books, codes, k):
    m, sub = len(books), d // len(books)
    # one table per sub-space: inner product of the query piece with each of the 256 centroids
    table = np.stack([books[j] @ q[j * sub:(j + 1) * sub] for j in range(m)])     # (m, 256)
    approx = table[np.arange(m), codes].sum(1)                                     # m lookups per vector
    return np.argsort(-approx)[:k]


print("\nproduct quantisation, 256 centroids per sub-space (1 byte per sub-vector):")
for m in (12, 24, 48, 96):
    books, codes = pq_train_encode(X, m)
    plain = [pq_search(q, books, codes, K_NN) for q in Qs]
    shortlist = [pq_search(q, books, codes, 100) for q in Qs]
    rerank = [ids[np.argsort(-(X[ids] @ q))[:K_NN]] for q, ids in zip(Qs, shortlist)]
    print(f"  m={m:>2}: {m:>2} bytes per vector ({d * 4 // m:>3}x smaller), recall@10 {recall(plain):.3f}; "
          f"top 100 by codes then exact rescoring: {recall(rerank):.3f}")


# --- HNSW: layered graph, greedy descent, beam search on layer 0. ------------------------------
class HNSW:
    def __init__(self, M=16, ef_construction=64, seed=0):
        self.M, self.M0, self.efc = M, 2 * M, ef_construction
        self.mL = 1 / math.log(M)                     # the paper's suggested normalisation
        self.rng = np.random.default_rng(seed)
        self.links, self.level, self.entry = [], [], None
        self.computed = 0

    def sim(self, q, ids):
        self.computed += len(ids)
        return X[ids] @ q

    def search_layer(self, q, entries, ef, layer):
        """Best-first search: expand the closest unexpanded candidate until none can improve
        the ef best found so far."""
        visited = set(entries)
        s = self.sim(q, list(entries))
        cand = [(-x, e) for x, e in zip(s, entries)]          # max-heap on similarity
        best = [(x, e) for x, e in zip(s, entries)]           # min-heap: worst of the best on top
        heapq.heapify(cand)
        heapq.heapify(best)
        while len(best) > ef:
            heapq.heappop(best)
        while cand:
            neg, c = heapq.heappop(cand)
            if -neg < best[0][0] and len(best) >= ef:
                break
            new = [n for n in self.links[c][layer] if n not in visited]
            visited.update(new)
            if not new:
                continue
            for x, n in zip(self.sim(q, new), new):
                if len(best) < ef or x > best[0][0]:
                    heapq.heappush(cand, (-x, n))
                    heapq.heappush(best, (x, n))
                    if len(best) > ef:
                        heapq.heappop(best)
        return [e for _, e in sorted(best, reverse=True)]

    def select(self, base, candidates, m):
        """The paper's heuristic: from nearest to farthest, keep a candidate only if it is more
        similar to the base than to every neighbour already kept."""
        cand = sorted(candidates, key=lambda c: -float(X[c] @ X[base]))
        kept = []
        for c in cand:
            if len(kept) == m:
                break
            s = float(X[c] @ X[base])
            if all(s > float(X[c] @ X[k]) for k in kept):
                kept.append(c)
        return kept

    def insert(self, i):
        top = int(-math.log(1.0 - self.rng.random()) * self.mL)   # level: floor(-ln U * mL)
        self.links.append([[] for _ in range(top + 1)])
        self.level.append(top)
        if self.entry is None:
            self.entry = i
            return
        q, ep = X[i], [self.entry]
        for layer in range(self.level[self.entry], top, -1):      # greedy, one candidate
            ep = self.search_layer(q, ep, 1, layer)
        for layer in range(min(top, self.level[self.entry]), -1, -1):
            found = self.search_layer(q, ep, self.efc, layer)
            cap = self.M0 if layer == 0 else self.M
            self.links[i][layer] = self.select(i, found, self.M)
            for n in self.links[i][layer]:
                nb = self.links[n][layer]
                nb.append(i)
                if len(nb) > cap:                                 # too many links: re-select
                    self.links[n][layer] = self.select(n, nb, cap)
            ep = found
        if top > self.level[self.entry]:
            self.entry = i

    def search(self, q, k, ef):
        ep = [self.entry]
        for layer in range(self.level[self.entry], 0, -1):
            ep = self.search_layer(q, ep, 1, layer)
        return self.search_layer(q, ep, max(ef, k), 0)[:k]


graph = HNSW(M=16, ef_construction=64)
for i in range(N):
    graph.insert(i)
levels = np.bincount(graph.level)
print(f"\nHNSW, M=16 (32 links on layer 0), ef_construction=64, mL=1/ln 16 = {graph.mL:.3f}")
for l, count in enumerate(levels):
    print(f"  layer {l}: {int((np.array(graph.level) >= l).sum()):>5} on it; expected N/16^l = {N / 16 ** l:7.1f}")
print(f"  build: {graph.computed / N:.0f} similarity computations per inserted vector")
for ef in (10, 20, 40, 80, 160):
    graph.computed = 0
    found = [graph.search(q, K_NN, ef) for q in Qs]
    print(f"  ef_search={ef:>3}: recall@10 {recall(found):.3f}, "
          f"{graph.computed / len(Qs):6.0f} similarities per query ({graph.computed / len(Qs) / N:5.1%} of exact)")
