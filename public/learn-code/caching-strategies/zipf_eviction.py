"""How much traffic repeats, and how LRU and LFU caches capture it.

Part 1: shares of a finite Zipf catalogue.  Part 2: LRU, LFU and the best static
cache on one seeded Zipf trace.  Writes zipf_eviction.json for the lesson's plot.
Run: python zipf_eviction.py   (standard library only)
"""
import json
import random
from bisect import bisect_left
from collections import OrderedDict, defaultdict
from itertools import accumulate


def zipf_weights(n, s):
    """Query i (1-based rank) has weight i^-s; normalise by the finite sum H_{n,s}."""
    w = [i ** -s for i in range(1, n + 1)]
    total = sum(w)
    return [x / total for x in w]


def top_share(n, s, k):
    """Share of requests that go to the k most popular of n queries."""
    return sum(zipf_weights(n, s)[:k])


print("Part 1: share of traffic in the most popular queries")
for n in (1_000, 10_000, 100_000):
    print(f"  s=1.0  N={n:>7,}  top 1%: {top_share(n, 1.0, n // 100):.1%}  top 10%: {top_share(n, 1.0, n // 10):.1%}")
print(f"  s=2.0  N= 10,000  top 10 queries: {top_share(10_000, 2.0, 10):.1%}")


class LRU:
    def __init__(self, capacity):
        self.capacity, self.items, self.hits = capacity, OrderedDict(), 0

    def access(self, q):
        if q in self.items:
            self.items.move_to_end(q)
            self.hits += 1
            return
        self.items[q] = True
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)


class LFU:
    """In-cache LFU in O(1): a count per resident query and one recency-ordered
    bucket per count. A query's count is forgotten when it is evicted."""

    def __init__(self, capacity):
        self.capacity, self.hits = capacity, 0
        self.count = {}
        self.buckets = defaultdict(OrderedDict)
        self.min_count = 0

    def _bump(self, q):
        c = self.count[q]
        del self.buckets[c][q]
        if not self.buckets[c]:
            del self.buckets[c]
            if self.min_count == c:
                self.min_count = c + 1
        self.count[q] = c + 1
        self.buckets[c + 1][q] = True

    def access(self, q):
        if q in self.count:
            self.hits += 1
            self._bump(q)
            return
        if len(self.count) >= self.capacity:
            victim, _ = self.buckets[self.min_count].popitem(last=False)
            if not self.buckets[self.min_count]:
                del self.buckets[self.min_count]
            del self.count[victim]
        self.count[q] = 1
        self.buckets[1][q] = True
        self.min_count = 1


N, S, REQUESTS, SEED = 1_000, 1.0, 20_000, 2026
SIZES = [10, 20, 50, 100, 200, 400]
rng = random.Random(SEED)
cdf = list(accumulate(zipf_weights(N, S)))
trace = [min(bisect_left(cdf, rng.random()), N - 1) for _ in range(REQUESTS)]
distinct = len(set(trace))

print()
print(f"Part 2: {REQUESTS:,} requests over {N:,} queries, Zipf s={S}, seed {SEED}")
print(f"  distinct queries seen: {distinct}; first sightings (misses no cache avoids): {distinct / REQUESTS:.1%}")
print(f"  {'size':>5}  {'LRU':>6}  {'LFU':>6}  {'top-K static':>12}")
rows = []
for k in SIZES:
    lru, lfu = LRU(k), LFU(k)
    for q in trace:
        lru.access(q)
        lfu.access(q)
    static = sum(1 for q in trace if q < k) / REQUESTS     # cache pre-filled with the true top k
    rows.append({"size": k, "lru": lru.hits / REQUESTS, "lfu": lfu.hits / REQUESTS, "static": static,
                 "formula": top_share(N, S, k)})
    print(f"  {k:>5}  {lru.hits / REQUESTS:>6.1%}  {lfu.hits / REQUESTS:>6.1%}  {static:>12.1%}")

with open("zipf_eviction.json", "w", encoding="utf-8") as f:
    json.dump({"catalogue": N, "s": S, "requests": REQUESTS, "seed": SEED, "rows": rows}, f, indent=1)
