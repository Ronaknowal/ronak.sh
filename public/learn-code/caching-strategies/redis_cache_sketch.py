"""Configuration sketch: the exact cache on a Redis server with redis-py.

Not run for the lesson (no Redis server was available); the calls follow the redis-py 7.1
signature of Redis.set(name, value, ex=..., px=..., nx=...). Start a server with
redis-cache.conf, then run: python redis_cache_sketch.py
"""
import json
import time
import uuid

import redis
from cache_common import cacheable, request_key

r = redis.Redis(host="localhost", port=6379, decode_responses=True)
TTL_SECONDS = 3600
LOCK_MS = 30_000             # longer than the slowest expected inference


def answer(request, run_model):
    if not cacheable(request):
        return run_model(request)
    key = request_key(request)                 # namespace "llm:v1" + SHA-256 of the request in sorted-key JSON
    cached = r.get(key)
    if cached is not None:
        return json.loads(cached)
    token = str(uuid.uuid4())
    # Only one caller wins this lock per key; the others poll for the answer it writes.
    if r.set(key + ":lock", token, nx=True, px=LOCK_MS):
        try:
            result = run_model(request)
            r.set(key, json.dumps(result), ex=TTL_SECONDS)
            return result
        finally:
            if r.get(key + ":lock") == token:  # not atomic; a Lua script makes it so
                r.delete(key + ":lock")
    for _ in range(300):
        time.sleep(0.1)
        cached = r.get(key)
        if cached is not None:
            return json.loads(cached)
    return run_model(request)                  # give up waiting after 30 s
