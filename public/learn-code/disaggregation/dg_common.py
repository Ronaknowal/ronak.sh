"""Cost model shared by the disaggregation programmes.

Model shape: Llama 3 70B as listed in the Llama 3 paper (80 layers, model width
8,192, feed-forward width 28,672, 64 query heads, 8 key/value heads of width 128,
vocabulary 128,000), stored in BF16 (2 bytes per value).

Hardware: one "replica" is four H100 SXM GPUs running the model with tensor
parallelism. Each GPU is counted at its listed peaks: 989.5 dense BF16 TFLOP/s
(half the 1,979 listed with sparsity) and 3.35 TB/s of HBM bandwidth.

Every time here is a roofline lower bound: work divided by a peak rate, taking
whichever of arithmetic and memory traffic is slower. Real engines reach a
fraction of these peaks and also spend time on communication between the four
GPUs, which this model leaves out.

The lesson page runs the same functions in JavaScript with the same order of
operations, so the page and these programmes print the same numbers.
"""

import math

# ---- model shape ----
LAYERS = 80
D_MODEL = 8192
D_FF = 28672
HEADS = 64
KV_HEADS = 8
HEAD_DIM = 128
VOCAB = 128000
BYTES = 2  # BF16

ATTN_WEIGHTS = 2 * D_MODEL * D_MODEL + 2 * D_MODEL * KV_HEADS * HEAD_DIM  # Q, O and K, V projections
MLP_WEIGHTS = 3 * D_MODEL * D_FF                                         # gate, up and down
LAYER_WEIGHTS = ATTN_WEIGHTS + MLP_WEIGHTS
HEAD_WEIGHTS = VOCAB * D_MODEL            # output projection to the vocabulary
EMBED_WEIGHTS = VOCAB * D_MODEL           # input table: looked up, not multiplied
MATMUL_WEIGHTS = LAYERS * LAYER_WEIGHTS + HEAD_WEIGHTS
PARAMS = MATMUL_WEIGHTS + EMBED_WEIGHTS

# key and value vectors for one token in every layer
KV_PER_TOKEN = 2 * LAYERS * KV_HEADS * HEAD_DIM * BYTES

# ---- hardware: one replica of four H100 SXM ----
GPUS = 4
FLOPS = GPUS * 989.5e12
HBM = GPUS * 3.35e12
HBM_BYTES = GPUS * 80e9
KV_BUDGET = 0.9 * HBM_BYTES - PARAMS * BYTES  # memory left for the KV cache


def prefill_flops(n, done=0):
    """FLOPs to process n more prompt tokens after `done` already-processed ones.

    Weight matmuls cost 2 FLOPs per weight per token. Causal attention lets token
    i read i keys; scores and the weighted sum each cost 2 * D_MODEL FLOPs per
    key, so a chunk pays 4 * D_MODEL * done * n for the preceding keys and about
    2 * D_MODEL * n * n for the keys inside the chunk.
    """
    linear = 2 * MATMUL_WEIGHTS * n
    attention = LAYERS * (4 * D_MODEL * done * n + 2 * D_MODEL * n * n)
    return linear + attention


def step_time(prefill_tokens=0, prefill_done=0, contexts=()):
    """Seconds for one engine iteration: a prefill chunk plus one token for each context."""
    flops = prefill_flops(prefill_tokens, prefill_done) if prefill_tokens else 0.0
    traffic = MATMUL_WEIGHTS * BYTES
    if prefill_tokens:
        traffic += KV_PER_TOKEN * (prefill_done + prefill_tokens)
    for c in contexts:
        flops += 2 * MATMUL_WEIGHTS + 4 * LAYERS * D_MODEL * c
        traffic += KV_PER_TOKEN * c
    return max(flops / FLOPS, traffic / HBM)


def prefill_time(n):
    return step_time(n, 0, ())


def transfer(n, gbit, kv_bytes_per_token=KV_PER_TOKEN, layers=LAYERS):
    """Layer-by-layer KV transfer of an n-token prompt over a link of `gbit` Gbit/s.

    Returns (total, per_layer, exposed) in seconds. Layer i's keys and values can
    leave once layer i has been computed; `exposed` is the time between the end of
    the prefill and the arrival of the last layer.
    """
    total = n * kv_bytes_per_token / (gbit * 1e9 / 8)
    per_layer = total / layers
    compute_layer = prefill_time(n) / layers
    exposed = max(per_layer, layers * per_layer - (layers - 1) * compute_layer)
    return total, per_layer, exposed


# ---- seeded randomness and percentiles, shared with the page ----
MASK = 0xFFFFFFFF


def imul(a, b):
    return (a * b) & MASK


class Mulberry32:
    def __init__(self, seed):
        self.state = seed & MASK

    def random(self):
        self.state = (self.state + 0x6D2B79F5) & MASK
        t = self.state
        t = imul(t ^ (t >> 15), t | 1)
        t = ((t + imul(t ^ (t >> 7), t | 61)) & MASK) ^ t
        return ((t ^ (t >> 14)) & MASK) / 4294967296


def percentile(values, q):
    """Nearest-rank percentile."""
    ordered = sorted(values)
    rank = max(1, -(-int(round(q * 1000)) * len(ordered) // 1000))
    return ordered[rank - 1]


def exponential(rng, mean):
    return -math.log(1.0 - rng.random()) * mean
