"""Design fixtures for Conditioning, Stability & Numerical Analysis, design r1.

Every number stated in design-r1.md is computed here. Run with `python -B` from the
application root. Output is saved beside this file as design-fixtures-r1.stdout.txt.
Requires NumPy, ml_dtypes and PyTorch for the low-precision format sections only.
"""
import math
import sys
from fractions import Fraction as F

import ml_dtypes
import numpy as np
import torch

sys.dont_write_bytecode = True


def section(title):
    print(f"\n== {title}")


# A. Toy binary lattice with four significant bits, round to nearest, ties to even.
def round_toy(value, bits=4):
    value = F(value)
    exponent = math.floor(math.log2(value))
    gap = F(2) ** (exponent - (bits - 1))
    q, r = divmod(value, gap)
    q = int(q)
    if r * 2 > gap or (r * 2 == gap and q % 2 == 1):
        q += 1
    return q * gap, gap


section("A toy lattice")
for v in [F(17, 16), F(19, 16), F(17, 8), F(19, 8)]:
    stored, gap = round_toy(v)
    print(f"{v} -> {stored}  gap {gap}")

# B. Binary64 constants and an integer that does not survive conversion.
section("B binary64")
print("gap above 1 =", np.finfo(np.float64).eps == 2.0 ** -52, "u =", 2.0 ** -53)
print("1+u ->", 1 + 2.0 ** -53 == 1.0, " 1+3u ->", (1 + 3 * 2.0 ** -53) == 1 + 2.0 ** -51)
print("min normal", np.finfo(np.float64).tiny == 2.0 ** -1022, " min subnormal", 2.0 ** -1074 == 5e-324)
print("float('10000000000000001') =", int(float("10000000000000001")))

# C. Formats used in machine learning (finfo from ml_dtypes, cross-checked with torch).
section("C formats")
formats = [
    ("float64", np.float64, torch.float64),
    ("float32", np.float32, torch.float32),
    ("float16", np.float16, torch.float16),
    ("bfloat16", ml_dtypes.bfloat16, torch.bfloat16),
    ("float8_e4m3fn", ml_dtypes.float8_e4m3fn, torch.float8_e4m3fn),
    ("float8_e5m2", ml_dtypes.float8_e5m2, torch.float8_e5m2),
]
for name, np_type, torch_type in formats:
    fi = ml_dtypes.finfo(np_type)
    ti = torch.finfo(torch_type)
    assert float(fi.eps) == ti.eps and float(fi.max) == ti.max and float(fi.tiny) == ti.tiny, name
    print(f"{name:14s} sig bits {fi.nmant + 1:2d}  gap@1 {float(fi.eps):.6g}  u {float(fi.eps) / 2:.6g}  "
          f"max {float(fi.max):.6g}  min normal {float(fi.tiny):.6g}  min subnormal {float(fi.smallest_subnormal):.6g}")

# D. A counter that stops counting: x + 1 == x once the gap exceeds 2.
section("D stalled counters")
for name, dtype in [("float16", torch.float16), ("bfloat16", torch.bfloat16), ("float32", torch.float32)]:
    x = torch.tensor(0, dtype=dtype)
    one = torch.tensor(1, dtype=dtype)
    steps = 0
    while True:
        nxt = x + one
        if nxt == x:
            break
        x = nxt
        steps += 1
        if steps > 20_000_000:
            break
    print(f"{name}: counting by 1 stalls at {float(x):.0f}")

# E. Adam epsilon and small gradients in float16; loss scaling.
section("E float16 underflow and loss scaling")
eps = 1e-8
print("Adam default eps in float16 ->", float(torch.tensor(eps, dtype=torch.float16)),
      " in bfloat16 ->", f"{float(torch.tensor(eps, dtype=torch.bfloat16)):.6g}")
g = 3e-8
print("gradient 3e-8 in float16 ->", f"{float(torch.tensor(g, dtype=torch.float16)):.6g}",
      "(nearest subnormal multiple of 2^-24 =", f"{2.0 ** -24:.6g})")
g = 1e-8
scale = 2.0 ** 16
scaled = torch.tensor(g * scale, dtype=torch.float16)
recovered = float(scaled.float()) / scale
print("gradient 1e-8 unscaled in float16 ->", float(torch.tensor(g, dtype=torch.float16)))
print(f"scaled by 2^16 -> {float(scaled):.6g} in float16; unscaled in float32 -> {recovered:.6g}; "
      f"relative error {abs(recovered - g) / g:.3g}")
print("float16 overflow: 300*300 in float16 ->", float(torch.tensor(300., dtype=torch.float16) ** 2))

# F. Equivalent expressions: sqrt(1+x)-1 at x = 2^-54.
section("F cancellation repair")
x = 2.0 ** -54
print("direct", math.sqrt(1 + x) - 1, " rationalized", repr(x / (math.sqrt(1 + x) + 1)))
print("kappa_f(x) at 2^-54 =", (math.sqrt(1 + x) + 1) / (2 * math.sqrt(1 + x)))
print("expm1(1e-10) =", repr(math.expm1(1e-10)), " exp(1e-10)-1 =", repr(math.exp(1e-10) - 1))

# G. Two-channel sensitivity.
section("G sensitivity")
e, d = F(1, 16), F(1, 256)
x2 = 1 + d / e
x1 = 1 - d / e
kappa = (2 + e) ** 2 / e
print("x =", (x1, x2), " relative change", max(abs(x1 - 1), abs(x2 - 1)), " kappa_inf =", kappa,
      " bound", kappa * d / (2 + e))
e, d = F(1, 128), F(-1, 256)
print("practice: x =", (1 - d / e, 1 + d / e), " bound", (2 + e) * abs(d) / e)

# H. Backward error witnesses.
section("H backward error")
A = np.array([[1.0, 0.0], [0.0, 1e-6]]); b = np.array([1.0, 1e-6]); xh = np.array([1.0, 0.0])
r = b - A @ xh
eta_n = np.abs(r).max() / (np.abs(A).sum(axis=1).max() * np.abs(xh).max() + np.abs(b).max())
den = np.abs(A) @ np.abs(xh) + np.abs(b)
eta_c = max(abs(ri) / di for ri, di in zip(r, den) if di != 0)
print(f"residual {r}, normwise {eta_n:.3g}, componentwise {eta_c:.3g}")

# I. Summation orders.
section("I summation")
def naive(xs):
    s = 0.0
    for v in xs:
        s += v
    return s

def kahan(xs):
    s = c = 0.0
    for v in xs:
        y = v - c
        t = s + y
        c = (t - s) - y
        s = t
    return s

def neumaier(xs):
    s = c = 0.0
    for v in xs:
        t = s + v
        c += (s - t) + v if abs(s) >= abs(v) else (v - t) + s
        s = t
    return s + c

for xs in ([1e16, 1.0, -1e16], [1e16, -1e16, 1.0], [2.0 ** 53, 1, 1, 1, 1], [1e16, 3.0, -1e16]):
    print(xs, "naive", naive(xs), "kahan", kahan(xs), "neumaier", neumaier(xs), "fsum", math.fsum(xs),
          "builtin sum", sum(xs))
n = 10 ** 6
u32 = 2.0 ** -24
rng = np.random.default_rng(20261018)
data = rng.random(n).astype(np.float32)
exact = math.fsum(data.astype(np.float64))
s = np.float32(0)
for v in data:
    s = np.float32(s + v)
print(f"n={n}: worst-case n*u32 = {n * u32:.4g}, sqrt(n)*u32 = {math.sqrt(n) * u32:.4g}, "
      f"observed relative error naive float32 = {abs(float(s) - exact) / exact:.4g}, "
      f"np.sum (pairwise) = {abs(float(np.sum(data)) - exact) / exact:.4g}")

# J. Log-sum-exp and softmax.
section("J log-sum-exp")
z = np.array([1000.0, 999.0, 998.0])
with np.errstate(over="ignore", invalid="ignore"):
    naive_lse = np.log(np.sum(np.exp(z)))
    naive_soft = np.exp(z) / np.sum(np.exp(z))
m = z.max()
lse = m + math.log(math.fsum(math.exp(v - m) for v in z))
soft = np.exp(z - lse)
print("naive", naive_lse, naive_soft, " shifted", repr(lse), np.round(soft, 6), "sum", soft.sum())
print("torch.logsumexp", repr(float(torch.logsumexp(torch.tensor(z), dim=0))))
z16 = torch.tensor([12.0, 11.0, 10.0], dtype=torch.float16)
print("float16 exp(12) ->", float(torch.exp(z16[0])), "(max 65504); shifted softmax in float16",
      [round(float(v), 4) for v in torch.softmax(z16.float(), 0).half()])

# K. Variance: textbook one-pass formula versus two-pass and Welford.
section("K variance")
vals = [4.0, 7.0, 13.0, 16.0]
for shift, dt in [(1e8, np.float64), (1e9, np.float64), (1e4, np.float32)]:
    xs = np.array([shift + v for v in vals], dtype=dt)
    nn = len(xs)
    one_pass = (np.sum(xs * xs, dtype=dt) - np.sum(xs, dtype=dt) ** 2 / dt(nn)) / dt(nn - 1)
    mean = np.sum(xs, dtype=dt) / dt(nn)
    two_pass = np.sum((xs - mean) ** 2, dtype=dt) / dt(nn - 1)
    mw = dt(0); m2 = dt(0)
    for k, v in enumerate(xs, 1):
        delta = v - mw
        mw = mw + delta / dt(k)
        m2 = m2 + delta * (v - mw)
    print(f"shift {shift:g} {np.dtype(dt).name}: one-pass {float(one_pass):.6g}, two-pass {float(two_pass):.6g}, "
          f"Welford {float(m2 / dt(nn - 1)):.6g}  (exact 30)")

# L. Normal equations versus QR (kappa squared).
section("L normal equations")
t = 2.0 ** -27
A = np.array([[1, 1], [1, 1 + t], [1, 1 - t]]); bb = np.array([0, -t, t])
G = A.T @ A
print("Gram lower-right stored", repr(G[1, 1]), "exact 3+2^-53; det(G) =", np.linalg.det(G))
print("lstsq", np.linalg.lstsq(A, bb, rcond=None)[0])
sv = np.linalg.svd(np.array([[1, 1], [1, 1 + 1e-4], [1, 1 - 1e-4]]), compute_uv=False)
print(f"kappa2(A) {sv[0] / sv[1]:.6g}, kappa2(A^T A) {(sv[0] / sv[1]) ** 2:.6g}")

# M. Error propagation.
section("M propagation")
n8 = sum(F(1, 100) * F(1, 2) ** j for j in range(8))
print("constant disturbance n=8:", n8, "= (1/50)(1-2^-8)", F(1, 50) * (1 - F(1, 256)))
print("alternating n=8:", F(1, 150) * (1 - F(1, 256)), " envelope", F(51, 2560))
print("consistent-but-unstable e_8 =", F(255, 64), " N=8 fixed T error (2^N-1)/N^2 =", F(2 ** 8 - 1, 64))
B = np.array([[0.5, 10.0], [0.0, 0.5]]); v = np.array([0.0, 1.0])
peak = max(np.abs(np.linalg.matrix_power(B, k) @ v).max() for k in range(1, 30))
print(f"nonnormal transient peak |B^n e0|_inf = {peak:.6g} at n=",
      int(np.argmax([np.abs(np.linalg.matrix_power(B, k) @ v).max() for k in range(1, 30)])) + 1)

print("\nversions: python", sys.version.split()[0], "numpy", np.__version__, "ml_dtypes", ml_dtypes.__version__,
      "torch", torch.__version__)
