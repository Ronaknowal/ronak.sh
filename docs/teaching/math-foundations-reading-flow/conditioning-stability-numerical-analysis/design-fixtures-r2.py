"""Design fixtures for Conditioning, Stability & Numerical Analysis, design r2.

Computes every number stated in design-r2.md (corrections to design-r1.md). Run with
`python -B` from the application root; output saved as design-fixtures-r2.stdout.txt.
All summation inputs are written as float literals: in CPython 3.12 an int item
bypasses the float compensation in built-in sum (review finding M1).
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


def round_toy(value, bits=4, emin=None):
    """Round a positive rational to a binary format with `bits` significant bits, ties to even.

    emin, if given, is the smallest normal exponent: below 2**emin the gap stays 2**(emin-bits+1).
    """
    value = F(value)
    if value == 0:
        return F(0), None
    exponent = math.floor(math.log2(value))
    if emin is not None:
        exponent = max(exponent, emin)
    gap = F(2) ** (exponent - (bits - 1))
    q, r = divmod(value, gap)
    q = int(q)
    if r * 2 > gap or (r * 2 == gap and q % 2 == 1):
        q += 1
    return q * gap, gap


def bits(value, places=8):
    """Binary expansion of a rational in [1, 2) to `places` bits after the point."""
    value = F(value)
    out = "1."
    frac = value - 1
    for _ in range(places):
        frac *= 2
        out += "1" if frac >= 1 else "0"
        frac -= int(frac >= 1)
    return out


# A. Summation with floats (M1).
section("A built-in sum with float items")
print("sum([2.0**53, 1.0, 1.0, 1.0, 1.0]) - 2**53 =", sum([2.0 ** 53, 1.0, 1.0, 1.0, 1.0]) - 2 ** 53,
      "  fsum:", math.fsum([2.0 ** 53, 1.0, 1.0, 1.0, 1.0]) - 2 ** 53)
print("sum([2.0**53, 1, 1, 1, 1]) - 2**53 (int ones) =", sum([2.0 ** 53, 1, 1, 1, 1]) - 2 ** 53)
xs = [2.0 ** 53, 1.0, 2.0 ** -53]
print("sum([2.0**53, 1.0, 2.0**-53]) - 2**53 =", sum(xs) - 2 ** 53, "  fsum:", math.fsum(xs) - 2 ** 53)
print("sum([1e16, 1.0, -1e16]) =", sum([1e16, 1.0, -1e16]), "  with int 1:", sum([1e16, 1, -1e16]))


def naive(values):
    s = 0.0
    for v in values:
        s += v
    return s


def kahan(values):
    s = c = 0.0
    for v in values:
        y = v - c
        t = s + y
        c = (t - s) - y
        s = t
    return s


def neumaier(values):
    s = c = 0.0
    for v in values:
        t = s + v
        c += (s - t) + v if abs(s) >= abs(v) else (v - t) + s
        s = t
    return s + c


def balanced(values):
    if len(values) == 1:
        return values[0]
    mid = len(values) // 2
    return balanced(values[:mid]) + balanced(values[mid:])


for order in ([1e16, 1.0, -1e16], [1e16, -1e16, 1.0], [2.0 ** 53, 1.0, 1.0, 1.0, 1.0]):
    print(order, "naive", naive(order), "balanced", balanced(order), "kahan", kahan(order),
          "neumaier", neumaier(order), "fsum", math.fsum(order), "sum", sum(order))

# B. Practice 5 replacement: [1e16, 5.0, -1e16].
section("B practice 5 (new order)")
p5 = [1e16, 5.0, -1e16]
print(p5, "naive", naive(p5), "balanced", balanced(p5), "kahan", kahan(p5), "neumaier", neumaier(p5),
      "fsum", math.fsum(p5), "sum", sum(p5))

# C. One-pass variance: depends on how sums are accumulated (M2).
section("C variance by accumulation method (float64)")
vals = [1e9 + v for v in (4.0, 7.0, 13.0, 16.0)]
n = len(vals)
squares = [v * v for v in vals]
print("stored squares minus exact squares:", [int(F(sq) - F(v) ** 2) for sq, v in zip(squares, vals)])
for name, add in [("left-to-right loop", naive), ("np.sum", lambda a: float(np.sum(np.array(a)))),
                  ("built-in sum", sum), ("math.fsum", math.fsum)]:
    one_pass = (add(squares) - add(vals) ** 2 / n) / (n - 1)
    print(f"{name:20s} one-pass {one_pass!r}")
mean = math.fsum(vals) / n
print("two-pass", math.fsum((v - mean) ** 2 for v in vals) / (n - 1))
mw = m2 = 0.0
for k, v in enumerate(vals, 1):
    d = v - mw
    mw += d / k
    m2 += d * (v - mw)
    print(f"  Welford step {k}: mean {mw!r} M2 {m2!r}")
print("Welford variance", m2 / (n - 1), " exact 30")
print("gap of float64 at 1e18:", math.ulp(1e18), " at 4e18:", math.ulp(4e18))

# D. Counters stall where the gap exceeds 2 (fast check at the stall point).
section("D stalled counters")
for name, dtype, stall in [("float16", torch.float16, 2048), ("bfloat16", torch.bfloat16, 256),
                           ("float32", torch.float32, 2 ** 24)]:
    x = torch.tensor(stall, dtype=dtype)
    below = torch.tensor(stall - 1, dtype=dtype)
    print(f"{name}: {stall}+1 == {stall}: {bool(x + 1 == x)};  {stall - 1}+1 == {stall}: {bool(below + 1 == x)}")

# E. Format range facts used in core text (M6) and FP8 special values (minor 7).
section("E ranges and overflow thresholds")
for name, t in [("float16", ml_dtypes.finfo(np.float16)), ("bfloat16", ml_dtypes.finfo(ml_dtypes.bfloat16)),
                ("float32", ml_dtypes.finfo(np.float32)), ("float64", ml_dtypes.finfo(np.float64))]:
    print(f"{name}: max {float(t.max):.6g}, exp overflows above ln(max) = {math.log(float(t.max)):.4f}, "
          f"finfo.eps = gap(1) = {float(t.eps):.6g}")
print("E4M3fn: 1000 ->", float(np.array(1000.0).astype(ml_dtypes.float8_e4m3fn)),
      " torch:", float(torch.tensor(1000.0).to(torch.float8_e4m3fn).float()))
print("E5M2: 1e5 ->", float(np.array(1e5).astype(ml_dtypes.float8_e5m2)),
      " torch:", float(torch.tensor(1e5).to(torch.float8_e5m2).float()))

# F. Adam: epsilon and second moment underflow when the optimizer state is float16 (M3).
section("F Adam with float16 parameters and state")
print("float16(1e-8) =", float(torch.tensor(1e-8, dtype=torch.float16)),
      " half of min subnormal 2^-25 =", 2.0 ** -25)
for grad in (0.0, 1e-4):
    p = torch.nn.Parameter(torch.ones(1, dtype=torch.float16))
    opt = torch.optim.Adam([p], lr=1e-3)
    p.grad = torch.tensor([grad], dtype=torch.float16)
    opt.step()
    state = opt.state[p]
    print(f"float16 Adam, grad {grad}: param after one step {float(p)} ; exp_avg_sq {float(state['exp_avg_sq'])}")
for grad in (0.0, 1e-4):
    p = torch.nn.Parameter(torch.ones(1, dtype=torch.float32))
    opt = torch.optim.Adam([p], lr=1e-3)
    p.grad = torch.tensor([grad], dtype=torch.float32)
    opt.step()
    print(f"float32 Adam, grad {grad}: param after one step {float(p)!r}")
print("(1-0.999)*(1e-4)^2 =", (1 - 0.999) * 1e-8, " in float16:",
      float(torch.tensor((1 - 0.999) * 1e-8, dtype=torch.float16)))

# G. Loss scaling: practice 13 redesigned (M4).
section("G loss scale ranges")
fmax = 65504.0
min_normal = 2.0 ** -14
for smallest, largest in [(2.0 ** -20, 50.0), (2.0 ** -30, 50.0)]:
    lo = math.ceil(math.log2(min_normal / smallest))
    hi = math.floor(math.log2(fmax / largest))
    print(f"smallest {smallest:.6g} (2^{int(math.log2(smallest))}), largest {largest}: need k >= {lo} to stay normal,"
          f" k <= {hi} to avoid overflow -> {'k in ' + str(list(range(lo, hi + 1))) if lo <= hi else 'no single power of two'}")
    lo_sub = math.ceil(math.log2(2.0 ** -24 / smallest))
    print(f"   keeping it nonzero (subnormal allowed) needs k >= {lo_sub}")
g = 1e-8
scaled = torch.tensor(g * 2.0 ** 16, dtype=torch.float16)
print(f"1e-8 scaled by 2^16 -> {float(scaled):.6g}; unscaled in float32 {float(scaled.float()) / 2.0 ** 16:.6g}; "
      f"relative error {abs(float(scaled.float()) / 2.0 ** 16 - g) / g:.3g} (u16 = {2.0 ** -11:.3g})")

# H. Log-sum-exp (reusing Entropy's m and s) and practice 11.
section("H log-sum-exp")
z = [1000.0, 999.0, 998.0]
m = max(z)
s = math.fsum(math.exp(v - m) for v in z)
print("m", m, "s", s, "lse", repr(m + math.log(s)), "softmax", [round(math.exp(v - m) / s, 6) for v in z])
z11 = [50.0, 52.0, 48.0, -math.inf]
m11 = max(z11)
s11 = math.fsum(math.exp(v - m11) for v in z11)
lse11 = m11 + math.log(s11)
lse16 = float(torch.tensor(lse11, dtype=torch.float16))
print("practice 11: unshifted float16 exp overflows for every finite entry:",
      all(math.isinf(float(torch.exp(torch.tensor(v, dtype=torch.float16)))) for v in z11[:3]))
print(f"  lse {lse11:.6f}; stored in float16 {lse16} (float16 gap at 52 = 2^{math.floor(math.log2(52)) - 10} = {2.0 ** (math.floor(math.log2(52)) - 10):.6g});"
      f" storage error {abs(lse16 - lse11):.6f}")
print("  softmax", [round(math.exp(v - m11) / s11, 5) for v in z11])

# I. Toy format for CS03 (minor 2): 4 significant bits, exponents -2..1.
section("I toy format with range")
toy = sorted({round_toy(F(k, 64), emin=-2)[0] for k in range(1, 4 * 64)})
toy = [v for v in toy if v <= F(15, 4)]
print("min normal", F(1, 4), " subnormal gap", F(1, 32), " max", max(toy), " count", len(toy))
for v in [F(1), F(9, 8), F(15, 8)]:
    print(f"  relative half-gap at {v}: {F(1, 16) * 1 / v * F(2) ** 0 if v < 2 else None}")
u_toy = F(1, 16)
print("  relative half-gap ranges from u/2 =", u_toy / 2, "(just below 2) to u =", u_toy, "(at 1)")

# J. Digit-by-digit cancellation in the 4-bit toy (M7).
section("J aligned-bit cancellation")
x = F(3, 32)
one_plus = round_toy(1 + x)[0]
root = round_toy(F(math.isqrt(int(one_plus * 2 ** 40)), 2 ** 20))[0]
direct = root - 1
rat_den = round_toy(root + 1)[0]
rationalized = round_toy(x / rat_den)[0]
exact = (1 + x) ** 0.5 - 1
print(f"1+x exact {bits(1 + x)} -> stored {bits(one_plus)} ({float(one_plus)})")
print(f"sqrt(stored) exact {math.sqrt(one_plus):.6f} -> stored {float(root)} = {bits(root)}")
print(f"direct sqrt(1+x)-1 = {direct}; rationalized x/(sqrt(1+x)+1) = {rationalized} = {float(rationalized)};"
      f" exact {exact:.6f}")
print(f"binary64: 1+2^-54 bits beyond 53 fall off -> stored 1.0: {1 + 2.0 ** -54 == 1.0}")

# K. Probabilistic bound wording (minor 3).
section("K summation growth")
n = 10 ** 6
u32 = 2.0 ** -24
lam = math.sqrt(2 * math.log(2 * n / 0.01)) / (1 - u32)
rng = np.random.default_rng(20261018)
data = rng.random(n).astype(np.float32)
exact_sum = math.fsum(data.astype(np.float64))
acc = np.float32(0)
for v in data:
    acc = np.float32(acc + v)
err = abs(float(acc) - exact_sum) / exact_sum
print(f"(n-1)u32 = {(n - 1) * u32:.4g}; lambda(99%) = {lam:.4f}; lambda*sqrt(n)*u32 = {lam * math.sqrt(n) * u32:.4g}")
print(f"observed naive float32 relative error {err:.4g} = {err / u32:.1f} u32; np.sum {abs(float(np.sum(data)) - exact_sum) / exact_sum:.4g}")

# L. Leak-free practice values (M5).
section("L practice replacements")
e, d = F(1, 32), F(1, 128)
print("practice 3: x =", (1 - d / e, 1 + d / e), " rel change", d / e, " bound", (2 + e) * abs(d) / e)
q, dist, steps = F(1, 3), F(1, 40), 6
const = sum(dist * q ** j for j in range(steps))
alt = sum(dist * (-1) ** (steps - 1 - j) * q ** j for j in range(steps))
print(f"practice 7: q=1/3, d=1/40, n=6: constant {const} (= (3/80)(1-3^-6) {F(3, 80) * (1 - F(1, 729))}),"
      f" alternating {alt}, envelope {const}, limit {dist / (1 - q)}")
N = 6
h = F(1, N)
y = [F(1), 1 + 2 * h * h]
for _ in range(N - 1):
    y.append(3 * y[-1] - 2 * y[-2])
print(f"practice 8: start error 2h^2 = {2 * h * h}, N=6 error {y[N] - 1} (= 2(2^6-1)/36 = {F(2 * (2 ** 6 - 1), 36)})")
print("body keeps: q=1/2, d=1/100 (plateau 1/50); N=8 with start error h^2 (e_8 = 255/64)")

# M. Unchanged body fixtures (rechecked).
section("M body fixtures")
e, d = F(1, 16), F(1, 256)
print("sensitivity x =", (1 - d / e, 1 + d / e), " kappa_inf", (2 + e) ** 2 / e, " bound", (2 + e) ** 2 / e * d / (2 + e))
A = np.array([[1.0, 0.0], [0.0, 1e-6]]); b = np.array([1.0, 1e-6]); xh = np.array([1.0, 0.0])
r = b - A @ xh
print("normwise", np.abs(r).max() / (np.abs(A).sum(axis=1).max() * np.abs(xh).max() + np.abs(b).max()),
      " componentwise", max(abs(ri) / di for ri, di in zip(r, np.abs(A) @ np.abs(xh) + np.abs(b)) if di))
B = np.array([[0.5, 10.0], [0.0, 0.5]]); v0 = np.array([0.0, 1.0])
print("nonnormal |B^n e_0|_inf for n=1..4:", [float(np.abs(np.linalg.matrix_power(B, k) @ v0).max()) for k in range(1, 5)])

print("\nversions: python", sys.version.split()[0], "numpy", np.__version__, "ml_dtypes", ml_dtypes.__version__,
      "torch", torch.__version__)
