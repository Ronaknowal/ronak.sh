"""Recompute every number the revised Vector Databases lesson states (Python -B, NumPy)."""
from math import comb, sqrt
import heapq
import numpy as np

print("§2 table, q = (1, 1), A = (1, 0), B = (4, 1)")
q, A, B = np.array([1., 1]), np.array([1., 0]), np.array([4., 1])
print(" dot", q @ A, q @ B, " cos", round(q @ A / np.linalg.norm(q) / np.linalg.norm(A), 4), round(q @ B / np.linalg.norm(q) / np.linalg.norm(B), 4),
      " l2", ((q - A) ** 2).sum(), ((q - B) ** 2).sum())
recs = {"A": (1, 0, 1), "B": (4, 1, 0), "C": (0, 2, 1), "D": (2, 2, 0), "E": (3, 0, 1), "F": (1, 3, 1)}
cos = {k: (v[0] + v[1]) / sqrt(2) / np.hypot(v[0], v[1]) for k, v in recs.items()}
rank = sorted(recs, key=lambda k: (-round(cos[k], 12), k))
print(" cosine ranking", rank, {k: round(cos[k], 4) for k in rank})
print(" filter first", [k for k in rank if recs[k][2]][:2], " top-2 then filter", [k for k in rank[:2] if recs[k][2]])
l2 = {k: (v[0] - 1) ** 2 + (v[1] - 1) ** 2 for k, v in recs.items()}
print(" squared L2 at q", l2)

print("§1 record figure cosines")
qv = np.array([.1, -.3, .8, .3])
for k, v in {"17-4": [.1, -.4, .9, .2], "17-5": [0, -.3, .9, .2], "22-1": [.2, -.3, .8, .3]}.items():
    v = np.array(v); print(" ", k, round(float(v @ qv / np.linalg.norm(v) / np.linalg.norm(qv)), 3))

print("§3 coarse lists")
pts = {"A": (1.9, 0), "B": (2.1, 0), "C": (4.2, 0), "D": (0, 1), "E": (2, 3), "F": (3, 4)}
cent = {"L0": (0, 0), "L1": (4, 0), "L2": (2, 4)}
d = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
lists = {c: [p for p in pts if min(cent, key=lambda k: (d(pts[p], cent[k]), k)) == c] for c in cent}
print(" lists", lists)
qq = (2.1, 0)
exact = sorted(pts, key=lambda p: (d(pts[p], qq), p))[:2]
for n in (1, 2, 3):
    sel = sorted(cent, key=lambda c: (d(cent[c], qq), c))[:n]
    cand = [p for c in sel for p in lists[c]]
    appr = sorted(cand, key=lambda p: (d(pts[p], qq), p))[:2]
    print(f"  probes {n}: lists {sel}, scored {len(cand)}, top2 {appr}, exact {exact}, recall {len(set(appr) & set(exact))}/2")

print("§3 HNSW graph, q = (5, 1)")
N = {'a': (0.5, 1.2), 'i': (1.7, 0.4), 'b': (3.0, 0.2), 'c': (3.0, 1.6), 'd': (4.0, 1.0),
     't': (5.8, 1.0), 'f': (7.0, 0.5), 'e': (6.9, 1.9), 'h': (8.4, 0.3), 'g': (9.6, 1.2)}
Q = (5.0, 1.0)
dq = lambda n: d(N[n], Q)
def knn(nodes, m=2, extra=()):
    E = {tuple(sorted((u, v))) for u in nodes for v in sorted((v for v in nodes if v != u), key=lambda v: (d(N[u], N[v]), v))[:m]}
    return E | {tuple(sorted(x)) for x in extra}
E = {2: {('a', 'g')}, 1: knn(['a', 'c', 'h', 'g']), 0: knn(list(N), extra=[('b', 'f')])}
nb = lambda l, u: sorted(v for (x, y) in E[l] for v in ((y,) if x == u else (x,) if y == u else ()))
def layer(l, entry, ef):
    vis = {entry}; C = [(dq(entry), entry)]; W = [(-dq(entry), entry)]
    while C:
        dc, c = heapq.heappop(C)
        if dc > -W[0][0]: break
        for v in nb(l, c):
            if v in vis: continue
            vis.add(v)
            if len(W) < ef or dq(v) < -W[0][0]:
                heapq.heappush(C, (dq(v), v)); heapq.heappush(W, (-dq(v), v))
                if len(W) > ef: heapq.heappop(W)
    return [n for _, n in sorted((-x, n) for x, n in W)]
print(" layer-0 links", sorted(E[0]))
print(" squared distances", {n: round(dq(n), 2) for n in N})
for ef in (2, 3):
    ep = 'a'
    for l in (2, 1):
        ep = layer(l, ep, 1)[0]; print(f"  ef {ef}: layer {l} ends at {ep}")
    print(f"  ef {ef}: layer 0 frontier {layer(0, ep, ef)}; true nearest {min(N, key=dq)}")

print("§6 RRF, c = 60:", {"A": round(1 / 61, 5), "B": round(2 / 62, 5), "C": round(1 / 63 + 1 / 61, 5), "D": round(1 / 63, 5)})

print("Practice 2: binomial, p = 0.02, at least 3 eligible")
P = lambda n: 1 - sum(comb(n, i) * 0.02 ** i * 0.98 ** (n - i) for i in range(3))
n = 3
while P(n) < 0.99: n += 1
print(f"  n = 150: {P(150):.3f}; smallest n with >= 0.99: {n} ({P(n):.4f}); n - 1: {P(n - 1):.5f}")
print("Practice 1: dot", 3, 1, "cos A 1, B", round(3 / sqrt(10), 4), "L2", 0, (3 - 1) ** 2 + 1)
print("Practice 3: precision gain at recall -> 1:", round(0.31 - 0.29, 2))
