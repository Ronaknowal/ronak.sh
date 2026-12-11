"""Three layers in order: exact response cache, semantic response cache, engine prefix blocks.

Uses cache_common.py, a brute-force semantic layer like the one in semantic_cache.py, the saved
embeddings, and a block-level model of an engine's prefix cache (16 tokens per block).
Run: python layered_cache.py   (needs NumPy)
"""
import json

import numpy as np
from cache_common import TTLLRUStore, cacheable, request_key

BLOCK = 16
SYSTEM_TOKENS = {"acme": 1210, "globex": 900}   # system prompt length per tenant
QUESTION_TOKENS = 20                            # every question counted as 20 tokens here
THRESHOLD = 0.80

data = json.load(open("faq_pairs.json", encoding="utf-8"))
emb = json.load(open("embeddings.json", encoding="utf-8"))
vectors = {s["question"]: v for s, v in zip(data["stored"], emb["stored"])}
vectors.update({q["question"]: v for q, v in zip(data["queries"], emb["queries"])})


class SemanticLayer:
    """Brute-force nearest neighbour per namespace (the scratch cache, inlined)."""
    def __init__(self, threshold):
        self.threshold, self.rows = threshold, {}

    def get(self, ns, vec):
        rows = self.rows.get(ns, [])
        if not rows:
            return None, 0.0
        sims = np.asarray([r[0] for r in rows], dtype=np.float32) @ np.asarray(vec, dtype=np.float32)
        j = int(np.argmax(sims))
        return (rows[j][1], float(sims[j])) if sims[j] >= self.threshold else (None, float(sims[j]))

    def put(self, ns, vec, answer):
        self.rows.setdefault(ns, []).append((vec, answer))


class EnginePrefixCache:
    """Full blocks of a tenant's system prompt stay resident after the first request."""
    def __init__(self):
        self.resident = set()

    def prefill(self, tenant):
        total = SYSTEM_TOKENS[tenant] + QUESTION_TOKENS
        reusable = (SYSTEM_TOKENS[tenant] // BLOCK) * BLOCK   # only complete blocks are shared
        reused = reusable if tenant in self.resident else 0
        self.resident.add(tenant)
        return total - reused, reused


exact = TTLLRUStore(capacity=10_000, ttl=3600)
semantic = SemanticLayer(THRESHOLD)
engine = EnginePrefixCache()
served = 0


def handle(tenant, question, temperature, t):
    global served
    req = {"model": "support-8b@2026-11-02", "system_version": "sys-v7", "tools": [],
           "messages": [{"role": "user", "content": question}],
           "sampling": {"temperature": temperature, "max_tokens": 256}, "tenant": tenant}
    ns = (tenant, req["model"], req["system_version"])
    if cacheable(req):
        hit = exact.get(request_key(req), t)
        if hit is not None:
            return "exact", hit, 0, 0
        hit, sim = semantic.get(ns, vectors[question])
        if hit is not None:
            return f"semantic {sim:.3f}", hit, 0, 0
    computed, reused = engine.prefill(tenant)
    served += 1
    answer = f"model answer {served}"
    if cacheable(req):
        exact.put(request_key(req), answer, t)
        semantic.put(ns, vectors[question], answer)
    return "engine", answer, computed, reused


trace = [("acme", "What is your return policy?", 0),
         ("acme", "What is your return policy?", 0),
         ("acme", "Is the store open on Sunday?", 0),
         ("acme", "Are you open on Sundays?", 0),
         ("acme", "Is the store closed on Sunday?", 0),
         ("acme", "How do I return a product?", 0),
         ("acme", "Do you ship to Canada?", 0.7),
         ("globex", "What is your return policy?", 0)]
print(f"semantic threshold {THRESHOLD}; system prompts {SYSTEM_TOKENS}; {BLOCK}-token blocks")
print(f"{'tenant':<7}{'question':<32}{'served by':<17}{'answer':<16}{'prefilled':>9}{'reused':>8}")
totals = [0, 0]
for i, (tenant, q, temp) in enumerate(trace):
    layer, answer, computed, reused = handle(tenant, q, temp, t=i)
    totals[0] += computed
    totals[1] += reused
    print(f"{tenant:<7}{q:<32}{layer:<17}{answer:<16}{computed:>9}{reused:>8}")
print(f"tokens prefilled {totals[0]:,}; tokens reused from resident blocks {totals[1]:,}; "
      f"model calls {served} of {len(trace)}")
