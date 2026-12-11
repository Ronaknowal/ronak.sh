"""Memory arithmetic for serving many fine-tuned variants of one base model.

The shapes are those of a Llama-3-8B-style decoder: 32 layers, hidden size 4096, and
grouped-query attention whose key and value projections produce 1024 values. Weights
are stored in bfloat16 (2 bytes). A LoRA adapter of rank r on a d_in x d_out matrix
adds two factors, d_in x r and r x d_out, so r (d_in + d_out) parameters.

Run:  python adapter_memory.py
"""
BYTES = 2                                   # bfloat16
BASE_PARAMS = 8.0e9
LAYERS, HIDDEN, KV_OUT = 32, 4096, 1024
PROJECTIONS = {"q": (HIDDEN, HIDDEN), "k": (HIDDEN, KV_OUT), "v": (HIDDEN, KV_OUT), "o": (HIDDEN, HIDDEN)}
GPU_GB, WEIGHT_BUDGET_GB = 80, 40           # the other 40 GB are left for the KV cache


def gb(n_bytes):
    return n_bytes / 1e9


def adapter_params(rank, projections=PROJECTIONS):
    return LAYERS * sum(rank * (d_in + d_out) for d_in, d_out in projections.values())


base_gb = gb(BASE_PARAMS * BYTES)
print(f"base model: {BASE_PARAMS / 1e9:.0f}B parameters x {BYTES} bytes = {base_gb:.1f} GB")
for rank in (8, 16, 64):
    p = adapter_params(rank)
    print(f"LoRA rank {rank:2d} on q, k, v, o: {p / 1e6:6.2f} M parameters = {gb(p * BYTES) * 1000:6.1f} MB "
          f"({p / BASE_PARAMS:.3%} of the base)")

variants = 10
full = variants * base_gb
adapters = base_gb + variants * gb(adapter_params(16) * BYTES)
print(f"\n{variants} fine-tuned variants as full copies: {full:.0f} GB of weights")
print(f"{variants} variants as rank-16 adapters on one base: {adapters:.2f} GB of weights")
print(f"\nwith {WEIGHT_BUDGET_GB} GB of an {GPU_GB} GB GPU for weights:")
print(f"  full copies that fit: {int(WEIGHT_BUDGET_GB // base_gb)}")
print(f"  rank-16 adapters that fit beside one base: "
      f"{int((WEIGHT_BUDGET_GB - base_gb) // gb(adapter_params(16) * BYTES))}")
