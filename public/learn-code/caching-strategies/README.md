# Caching strategies: runnable programmes

Python 3.12. Put all files in one folder and run each programme from that folder,
for example `python exact_cache.py`. Each `*.stdout.txt` file is the output of a run
with Python 3.12.8 on Windows.

| File | What it shows | Needs |
| --- | --- | --- |
| `cache_common.py` | Request key (sorted-key JSON + SHA-256) and a TTL store with LRU eviction; imported by the others | standard library |
| `exact_cache.py` | Hits, misses, bypass and expiry on a short trace; a key that leaves out the tool list | standard library |
| `cachetools_bridge.py` | The same cache with `cachetools.TTLCache`; coalescing concurrent misses with `cached(..., condition=...)` | cachetools 6 (6.2.0 used) |
| `zipf_eviction.py` | Zipf traffic shares; LRU, LFU and the best static cache on one seeded trace; writes `zipf_eviction.json` | standard library |
| `embed_queries.py` | Embeds the questions in `faq_pairs.json`; writes `embeddings.json` | sentence-transformers (6.0.0 used) and the all-MiniLM-L6-v2 weights, about 90 MB, downloaded on first use unless cached |
| `semantic_cache.py` | A semantic cache from scratch and a threshold sweep over the labelled queries; writes `semantic_sweep.json` | NumPy (2.4.4 used) |
| `faiss_bridge.py` | The same lookup with FAISS, and HNSW memory per entry | faiss-cpu (1.15.0 used), NumPy |
| `layered_cache.py` | Exact, semantic and engine prefix layers on one trace | NumPy |
| `kv_sharing.py` | KV bytes per token, fetch versus recompute, routing and pool capacity | standard library |
| `stampede.py` | One hot entry under no protection, coalescing and XFetch | standard library |
| `redis_cache_sketch.py`, `redis-cache.conf` | The exact cache on a Redis server with a lock for coalescing; sketches, not run | redis-py 7 and a Redis server |

`embeddings.json` is included, so every programme except `embed_queries.py` runs
without the sentence encoder. The timing in `cachetools_bridge.py` uses threads and
sleeps; on a heavily loaded machine the "lock only" count can come out lower than 8.
