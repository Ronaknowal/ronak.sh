"""Send only the KV blocks the decode replica does not already hold.

Run:  python prefix_placement.py
Standard library only; uses dg_common.py for the KV size and the seeded generator.

Prompts are split into 16-token blocks. Each block is named by a SHA-256 digest of
its parent's digest and its own token IDs, so equal names mean equal prefixes
(the parent-chained digests of the Prefix Caching lesson). A decode replica keeps the blocks it has
received, evicting the least recently used. A request needs to receive only the
blocks its chosen decode replica lacks.
"""

import hashlib
from array import array
from collections import OrderedDict

from dg_common import KV_PER_TOKEN, Mulberry32

BLOCK = 16
REPLICAS = 5
CACHE_BLOCKS = 1000          # blocks each decode replica keeps after requests finish
REQUESTS = 600
SHARED = 0.6                 # share of requests that start with a system prompt
SYSTEM_TOKENS = 1024
SYSTEMS = 12                 # distinct system prompts
SLACK = 3                    # prefix-aware: only replicas within 3 requests of the least used


def block_names(tokens):
    names, parent = [], b""
    for start in range(0, len(tokens) - len(tokens) % BLOCK, BLOCK):
        body = array("I", tokens[start:start + BLOCK]).tobytes()  # 4 bytes per token ID
        parent = hashlib.sha256(parent + body).digest()
        names.append(parent)
    return names


def workload(seed=3):
    rng = Mulberry32(seed)
    systems = [[int(rng.random() * 128000) for _ in range(SYSTEM_TOKENS)] for _ in range(SYSTEMS)]
    out = []
    for _ in range(REQUESTS):
        head = systems[int(rng.random() * SYSTEMS)] if rng.random() < SHARED else []
        tail = [int(rng.random() * 128000) for _ in range(100 + int(rng.random() * 1400))]
        out.append(head + tail)
    return out


def run(prefix_aware):
    caches = [OrderedDict() for _ in range(REPLICAS)]
    load = [0] * REPLICAS
    sent = full = hits = 0
    for k, tokens in enumerate(workload()):
        names = block_names(tokens)

        def matched(r):
            m = 0
            while m < len(names) and names[m] in caches[r]:
                m += 1
            return m

        if prefix_aware:
            # longest cached prefix among replicas not far above the least used
            near = [r for r in range(REPLICAS) if load[r] <= min(load) + SLACK]
            r = max(near, key=lambda r: (matched(r), -load[r], -r))
        else:
            r = min(range(REPLICAS), key=lambda r: (load[r], r))
        m = matched(r)
        hits += m > 0
        full += len(tokens) * KV_PER_TOKEN
        sent += (len(tokens) - m * BLOCK) * KV_PER_TOKEN
        load[r] += 1
        for name in names:                      # the replica now holds every block
            caches[r][name] = k
            caches[r].move_to_end(name)
        while len(caches[r]) > CACHE_BLOCKS:
            caches[r].popitem(last=False)
    return hits, sent, full, load


for label, aware in (("least requests", False), ("longest cached prefix", True)):
    hits, sent, full, load = run(aware)
    print(f"{label:<22} reuse {hits / REQUESTS:5.1%}   KV sent {sent / 1e9:7.1f} of {full / 1e9:.1f} GB"
          f"   ({1 - sent / full:5.1%} saved)   requests per replica {load}")
