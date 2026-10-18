import numpy as np
import torch

# One row per format: significant bits, gap above 1, largest value, smallest normal.
for name, dtype in [
    ("float64", torch.float64),
    ("float32", torch.float32),
    ("bfloat16", torch.bfloat16),
    ("float16", torch.float16),
]:
    info = torch.finfo(dtype)
    bits = round(-np.log2(info.eps)) + 1
    print(
        f"{name:9s} bits={bits:2d} gap(1)={info.eps:.6g} "
        f"max={info.max:.6g} smallest normal={info.tiny:.6g}"
    )

# A counter stops counting once the gap between stored numbers exceeds 2.
for name, dtype, stall in [
    ("float16", torch.float16, 2048),
    ("bfloat16", torch.bfloat16, 256),
]:
    count = torch.tensor(stall, dtype=dtype)
    print(f"{name}: {stall} + 1 = {float(count + 1):.0f}")

# Range: float16 overflows early, bfloat16 does not.
x = torch.tensor(300.0)
print("300 squared in float16:", float(x.half() ** 2))
print("300 squared in bfloat16:", float(x.bfloat16() ** 2))
print("exp(12) in float16:", float(torch.exp(torch.tensor(12.0, dtype=torch.float16))))
