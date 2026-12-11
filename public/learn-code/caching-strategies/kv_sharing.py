"""Sharing a prefix's KV cache across a fleet: copies, capacity, and fetch versus recompute.

All numbers come from the stated model sizes and assumptions; nothing is measured.
Run: python kv_sharing.py   (standard library only)
"""

MODELS = {   # layers, KV heads, head dimension, parameters (Llama 3.1 configurations)
    "8B": (32, 8, 128, 8.03e9),
    "70B": (80, 8, 128, 70.6e9),
}
BYTES = 2                    # BF16
PEAK = 989.5e12              # H100 SXM dense BF16 FLOP/s (1,979 with sparsity, halved)
MFU = 0.5                    # assumed share of peak a long prefill reaches
LATENCY = 0.001              # assumed fixed cost per fetch, seconds


def kv_bytes_per_token(layers, kv_heads, head_dim):
    return 2 * layers * kv_heads * head_dim * BYTES      # keys and values


def recompute_seconds(params, tokens):
    return 2 * params * tokens / (PEAK * MFU)            # about 2 FLOPs per parameter per token


def fetch_seconds(per_token, tokens, gbit_per_s):
    return LATENCY + per_token * tokens / (gbit_per_s * 1e9 / 8)


print("Part 1: KV bytes per token and the bandwidth at which fetching beats recomputing")
for name, (layers, heads, dim, params) in MODELS.items():
    b = kv_bytes_per_token(layers, heads, dim)
    breakeven = b * PEAK * MFU / (2 * params) * 8 / 1e9    # Gb/s, ignoring the fixed latency
    print(f"  {name:>3}: {b:,} B per token, 4,000-token prefix = {b * 4000 / 1e9:.2f} GB, "
          f"break-even {breakeven:.1f} Gb/s")

print()
print("Part 2: a 4,000-token prefix, recompute versus fetch (seconds)")
for name, (layers, heads, dim, params) in MODELS.items():
    b = kv_bytes_per_token(layers, heads, dim)
    fetches = "  ".join(f"{g:>3} Gb/s {fetch_seconds(b, 4000, g):.3f}" for g in (10, 25, 100, 400))
    print(f"  {name:>3}: recompute {recompute_seconds(params, 4000):.3f} | fetch {fetches}")

print()
print("Part 3: 200 prefixes with Zipf s=1 popularity, 4 workers holding 20 prefixes each")
weights = [1 / i for i in range(1, 201)]
total = sum(weights)
random_routing = sum(weights[:20]) / total        # every worker keeps the same top 20
affinity = sum(weights[:80]) / total              # each prefix lives on one worker: 80 distinct
print(f"  random routing:   top 20 everywhere, hit rate {random_routing:.1%}, 4 copies of each")
print(f"  prefix affinity:  top 80 across the pool, hit rate {affinity:.1%}, 1 copy of each")
