"""An exact response cache: key every output-affecting field, bound memory and age.

Run: python exact_cache.py   (standard library only)
"""
import copy
from cache_common import TTLLRUStore, cacheable, request_key

BASE = {
    "model": "support-8b@2026-11-02",
    "system_version": "sys-v7",
    "tools": ["track_order", "start_return"],
    "messages": [{"role": "user", "content": "What is your return policy?"}],
    "sampling": {"temperature": 0, "max_tokens": 256},
    "tenant": "acme",
}

calls = 0


def run_model(request):
    """Stand-in for inference: returns a numbered answer so reuse is visible."""
    global calls
    calls += 1
    return f"answer#{calls}"


def serve(store, request, now, fields=None):
    if not cacheable(request):
        return run_model(request), "bypass"
    key = request_key(request) if fields is None else request_key(request, fields)
    cached = store.get(key, now)
    if cached is not None:
        return cached, "hit"
    answer = run_model(request)
    store.put(key, answer, now)
    return answer, "miss"


def variant(**changes):
    r = copy.deepcopy(BASE)
    for field, value in changes.items():
        r[field] = value
    return r


def reset_calls():
    global calls
    calls = 0


if __name__ == "__main__":
    store = TTLLRUStore(capacity=1000, ttl=3600)
    trace = [
        (0, "first request", BASE),
        (5, "same request again", BASE),
        (9, "system prompt v8", variant(system_version="sys-v8")),
        (12, "other tenant", variant(tenant="globex")),
        (20, "temperature 0.7", variant(sampling={"temperature": 0.7, "max_tokens": 256})),
        (4000, "same request, 4000 s later", BASE),
    ]
    print(f"{'time':>6}  {'request':<28}{'result':<8}answer     key")
    for t, name, req in trace:
        answer, result = serve(store, req, t)
        key = request_key(req)[:19] + "…"
        print(f"{t:>6}  {name:<28}{result:<8}{answer:<11}{key}")
    print(f"store: {store.hits} hits, {store.misses} misses, {store.expirations} expired, {len(store)} entries")

    # A key that forgets one field shares an answer between requests that differ in it.
    NO_TOOLS = ("model", "system_version", "messages", "sampling", "tenant")
    reset_calls()
    short = TTLLRUStore(capacity=1000, ttl=3600)
    with_tools = BASE
    without_tools = variant(tools=[])
    a1, r1 = serve(short, with_tools, 0, NO_TOOLS)
    a2, r2 = serve(short, without_tools, 1, NO_TOOLS)
    print()
    print("key without the tools field:")
    print(f"  with tools     -> {r1} {a1}")
    print(f"  without tools  -> {r2} {a2}")
    print(f"  same key: {request_key(with_tools, NO_TOOLS) == request_key(without_tools, NO_TOOLS)};"
          f" full keys equal: {request_key(with_tools) == request_key(without_tools)}")
