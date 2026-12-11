"""Shared pieces for the caching programmes: a request key and a bounded TTL store.

Standard library only. Time is passed in explicitly so every run is repeatable.
"""
import hashlib
import json
from collections import OrderedDict

# Every field that can change the response belongs in the key.
KEY_FIELDS = ("model", "system_version", "tools", "messages", "sampling", "tenant")


def canonical_request(request: dict, fields=KEY_FIELDS) -> bytes:
    """One byte string per distinct request: sorted keys, no optional whitespace."""
    missing = [f for f in fields if f not in request]
    if missing:
        raise KeyError(f"request lacks key fields {missing}")
    chosen = {f: request[f] for f in fields}
    return json.dumps(chosen, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def request_key(request: dict, fields=KEY_FIELDS, namespace: str = "llm:v1") -> str:
    """Namespace plus a SHA-256 digest of the request in sorted-key JSON form."""
    return namespace + ":" + hashlib.sha256(canonical_request(request, fields)).hexdigest()


def cacheable(request: dict) -> bool:
    """Replay is safe only when the caller asked for a repeatable answer."""
    s = request["sampling"]
    return s.get("temperature", 1.0) == 0 or "seed" in s


class TTLLRUStore:
    """Key-value store with a time-to-live per entry and least-recently-used eviction.

    get and put are O(1): an OrderedDict keeps entries in recency order.
    """

    def __init__(self, capacity: int, ttl: float):
        self.capacity, self.ttl = capacity, ttl
        self._data = OrderedDict()          # key -> (value, expires_at)
        self.hits = self.misses = self.evictions = self.expirations = 0

    def get(self, key, now: float):
        item = self._data.get(key)
        if item is None:
            self.misses += 1
            return None
        value, expires_at = item
        if now >= expires_at:               # expired: treat as a miss and drop it
            del self._data[key]
            self.expirations += 1
            self.misses += 1
            return None
        self._data.move_to_end(key)         # most recently used goes to the end
        self.hits += 1
        return value

    def put(self, key, value, now: float):
        if key in self._data:
            self._data.move_to_end(key)
        self._data[key] = (value, now + self.ttl)
        if len(self._data) > self.capacity:
            self._data.popitem(last=False)  # least recently used is first
            self.evictions += 1

    def __len__(self):
        return len(self._data)
