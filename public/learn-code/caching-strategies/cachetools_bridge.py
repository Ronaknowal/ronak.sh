"""The same exact cache with cachetools, plus request coalescing on a miss.

Run: python cachetools_bridge.py   (needs cachetools 6; tested with 6.2.0)
"""
import threading
import time

import cachetools
from cache_common import request_key
from exact_cache import BASE, variant


class Clock:
    """A timer we can move by hand, so TTL expiry is repeatable."""
    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now


clock = Clock()
# TTLCache: least-recently-used eviction at maxsize, entries expire ttl after insertion.
store = cachetools.TTLCache(maxsize=1000, ttl=3600, timer=clock)
results = []
for t, name, req in [(0, "first request", BASE), (5, "same request again", BASE),
                     (9, "system prompt v8", variant(system_version="sys-v8")),
                     (12, "other tenant", variant(tenant="globex")),
                     (4000, "same request, 4000 s later", BASE)]:
    clock.now = t
    key = request_key(req)          # the same key function as exact_cache.py
    result = "hit" if key in store else "miss"
    if result == "miss":
        store[key] = f"answer@{t}"
    results.append((t, name, result, store[key]))
print(f"{'time':>6}  {'request':<28}{'result':<8}value")
for row in results:
    print(f"{row[0]:>6}  {row[1]:<28}{row[2]:<8}{row[3]}")
print(f"entries at time 4000: {store.currsize}")
print()

# Eight concurrent requests miss together. With lock only, each one runs the model;
# with lock and condition, cachetools runs it once and the others wait for that result.
def burst(use_condition):
    calls = 0
    cache = cachetools.TTLCache(maxsize=10, ttl=60)
    lock = threading.Lock()
    cond = threading.Condition(lock) if use_condition else None
    start = threading.Barrier(8)

    @cachetools.cached(cache, key=lambda req: request_key(req), lock=lock, condition=cond)
    def answer(req):
        nonlocal calls
        with counter_lock:
            calls += 1
        time.sleep(0.3)              # stands in for inference
        return "answer"

    def client():
        start.wait()
        answer(BASE)

    threads = [threading.Thread(target=client) for _ in range(8)]
    for th in threads:
        th.start()
    for th in threads:
        th.join()
    return calls


counter_lock = threading.Lock()
print(f"8 concurrent misses, lock only:        {burst(False)} model calls")
print(f"8 concurrent misses, lock + condition: {burst(True)} model call")
