"""Where the time goes in prefill and decode, and what moving the KV cache costs.

Run:  python phase_costs.py
Uses only the standard library and dg_common.py from the same folder.
"""

from dg_common import (BYTES, D_MODEL, FLOPS, HBM, KV_BUDGET, KV_PER_TOKEN, LAYERS,
                       MATMUL_WEIGHTS, PARAMS, prefill_flops, prefill_time,
                       step_time, transfer)


def model_size():
    print("1. Model and replica")
    print(f"   parameters                 {PARAMS / 1e9:.2f} billion")
    print(f"   weights in BF16            {PARAMS * BYTES / 1e9:.1f} GB")
    print(f"   KV cache per token         {KV_PER_TOKEN:,} bytes ({KV_PER_TOKEN / 1e6:.3f} MB)")
    print(f"   KV memory per replica      {KV_BUDGET / 1e9:.1f} GB (90% of 320 GB minus weights)")


def prefill_split():
    print("2. Prefill FLOPs: weight matmuls against causal attention")
    for n in (512, 4000, 32000, 128000):
        total = prefill_flops(n)
        linear = 2 * MATMUL_WEIGHTS * n
        print(f"   n = {n:>7,}  total {total:.3e}  attention share {1 - linear / total:6.1%}"
              f"  time {prefill_time(n) * 1e3:9.1f} ms")
    crossover = MATMUL_WEIGHTS / (LAYERS * D_MODEL)
    print(f"   attention equals the matmuls at n = {crossover:,.0f} tokens")


def roofline():
    print("3. Arithmetic intensity (FLOPs per byte of HBM traffic)")
    print(f"   ridge point: {FLOPS / HBM:.1f} FLOP/byte")
    cases = [("prefill 512 tokens", 512, 0), ("prefill 4,000 tokens", 4000, 0),
             ("decode batch 1, context 2,000", 0, 1), ("decode batch 64, context 2,000", 0, 64)]
    for name, n, batch in cases:
        if n:
            flops = prefill_flops(n)
            traffic = MATMUL_WEIGHTS * BYTES + KV_PER_TOKEN * n
            t = prefill_time(n)
        else:
            flops = batch * (2 * MATMUL_WEIGHTS + 4 * LAYERS * D_MODEL * 2000)
            traffic = MATMUL_WEIGHTS * BYTES + batch * KV_PER_TOKEN * 2000
            t = step_time(0, 0, [2000] * batch)
        bound = "compute" if flops / FLOPS > traffic / HBM else "memory"
        print(f"   {name:<31} {flops / traffic:8.1f}  {bound}-bound, {t * 1e3:7.2f} ms")


def decode_batches():
    print("4. One decode step at context 2,000")
    for batch in (1, 8, 32, 64, 128, 256):
        t = step_time(0, 0, [2000] * batch)
        print(f"   batch {batch:>3}: step {t * 1e3:6.2f} ms, {batch / t:8,.0f} tokens/s")


def transfers():
    print("5. KV transfer after prefill, layer by layer (BF16)")
    links = (25, 100, 400, 1600)
    print("   prompt    KV size   " + "".join(f"{f'{g} Gb/s':>21}" for g in links))
    for n in (512, 4000, 32000):
        cells = []
        for g in links:
            total, _, exposed = transfer(n, g)
            cells.append(f"{total * 1e3:8.1f} / {exposed * 1e3:7.2f} ms")
        print(f"   {n:>6,}  {n * KV_PER_TOKEN / 1e9:6.2f} GB  " + "".join(f"{c:>21}" for c in cells))
    print("   each cell: whole transfer / time still exposed after the prefill ends")
    total, _, exposed = transfer(4000, 25, KV_PER_TOKEN // 2)
    print(f"   FP8 KV (1 byte per value), 4,000 tokens at 25 Gb/s: {total * 1e3:.1f} / {exposed * 1e3:.2f} ms")


for part in (model_size, prefill_split, roofline, decode_batches, transfers):
    part()
    print()
