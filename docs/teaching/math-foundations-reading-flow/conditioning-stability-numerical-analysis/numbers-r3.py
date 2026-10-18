"""Recompute every number stated in the Conditioning lesson (revision 3) and check that the
stated text appears in the lesson source. Run with `python -B` from the application root.

Each claim is (text as written in the source, value computed here, tolerance or exact flag).
"""
import math
import sys
from fractions import Fraction as F

import numpy as np
import torch

sys.dont_write_bytecode = True
SOURCES = [
    "src/learn/data/topics/conditioning-stability-numerical-analysis.jsx",
    "src/learn/components/lesson-labs/ConditioningReadingDrawings.jsx",
    "src/learn/components/lesson-labs/ConditioningReadingLabs.jsx",
    "src/learn/data/conditioning-reading-models.js",
]
text = "\n".join(open(p, encoding="utf-8").read() for p in SOURCES)
failures = []
checked = 0


def claim(written, ok, note=""):
    global checked
    checked += 1
    present = written in text
    if not (present and ok):
        failures.append(f"{written!r}: present={present} value_ok={ok} {note}")


def near(a, b, rel=5e-3):
    return abs(a - b) <= rel * abs(b)


# Section 1 and 2: norms, rounding, formats.
claim("‖(−3, 2)‖∞ = 3", max(abs(-3), abs(2)) == 3)
claim("so ‖A‖∞ = 4", max(abs(1) + abs(-2), abs(0) + abs(4)) == 4)
claim("1 + 3u rounds to 1 + 4u", (1 + 3 * 2.0 ** -53) == 1 + 4 * 2.0 ** -53)
claim("smallest subnormal 2⁻¹⁰⁷⁴", 2.0 ** -1074 > 0 and 2.0 ** -1075 == 0)
claim("ln 65504 ≈ 11.09", near(math.log(65504), 11.09, 1e-3))
claim("about 88.72", near(math.log(float(torch.finfo(torch.float32).max)), 88.72, 1e-4))
claim("709.78", near(math.log(sys.float_info.max), 709.78, 1e-5))
claim("2⁻⁷ = 0.0078125", 2 ** -7 == 0.0078125)
claim("counter stuck in bfloat16 stops at 256", float(torch.tensor(256.0, dtype=torch.bfloat16) + 1) == 256)
claim("float16 counter stops at 2048", float(torch.tensor(2048.0, dtype=torch.float16) + 1) == 2048)
claim("the next value up is 258", float(torch.tensor(258.0, dtype=torch.bfloat16)) == 258 and float(torch.tensor(257.0, dtype=torch.bfloat16)) == 256)
claim("stores it as 90112", float(torch.tensor(300.0).bfloat16() ** 2) == 90112)
claim("gap at that size is 512", float(torch.tensor(65536.0 * 1.5, dtype=torch.bfloat16)) > 0 and 2 ** (16 - 7) == 512)
claim("up to 448", float(torch.finfo(torch.float8_e4m3fn).max) == 448)
claim("above 57344", float(torch.finfo(torch.float8_e5m2).max) == 57344)
claim("1.3 goes to 1.25", abs(1.3 - 1.25) < abs(1.3 - 1.375))

# Section 3: cancellation, log-sum-exp, variance.
root = math.sqrt(1.125)
claim("1.0607", near(root, 1.0607, 1e-4))
claim("3/64 = 0.046875", 3 / 64 == 0.046875)
claim("0.045825", near(math.sqrt(1 + 3 / 32) - 1, 0.045825, 1e-5))
claim("2.7755575615628914×10⁻¹⁷", repr(2.0 ** -54 / (math.sqrt(1 + 2.0 ** -54) + 1)) == "2.7755575615628914e-17")
claim("From k = 53 on, 1 + x itself rounds to exactly 1", 1 + 2.0 ** -53 == 1 and 1 + 2.0 ** -52 != 1)
z = [1000.0, 999.0, 998.0]
s = math.fsum(math.exp(v - 1000) for v in z)
# CS06's caption prints the model's value live: check the expression and the value.
claim("log-sum-exp = m + log s = ${fmt(state.value, 10)}", near(1000 + math.log(s), 1000.4076059644, 1e-13))
vals = [1e9 + 4.0, 1e9 + 7.0, 1e9 + 13.0, 1e9 + 16.0]
diffs = [int(F(v * v) - F(v) ** 2) for v in vals]
claim("−16, −49, −41 and 0", diffs == [-16, -49, -41, 0])
claim("the gap near 10¹⁸ is 128", math.ulp(1e18) == 128)
claim("binary64 gap is 512", math.ulp(4e18) == 512)
total = total_sq = 0.0
for v in vals:
    total += v
    total_sq += v * v
claim("returns −170.67", near((total_sq - total * total / 4) / 3, -170.67, 1e-4))
claim("return the exact 30", math.fsum((v - math.fsum(vals) / 4) ** 2 for v in vals) / 3 == 30)

# Section 4: sensitivity.
e, d = F(1, 16), F(1, 256)
claim("(15/16, 17/16)", (1 - d / e, 1 + d / e) == (F(15, 16), F(17, 16)))
claim("33/256", (2 + e) ** 2 / e * d / (2 + e) == F(33, 256))
claim("sixteen times the reading change", (d / e) / d == 16)

# Section 5: backward error.
claim("so η = 5×10⁻⁷", 1e-6 / 2 == 5e-7)
claim("κ∞ = 10⁶ and κη = 1/2", 1e6 * 5e-7 == 0.5 and 2 * 0.5 / (1 - 0.5) == 2)

# Section 6: summation.
claim("about 2×10¹⁶", near(float((F(1e16) * 2 + 1) / 1), 2e16, 1e-6))
claim("returns 2⁵³ + 2", math.fsum([2.0 ** 53, 1.0, 2.0 ** -53]) == 2.0 ** 53 + 2 and sum([2.0 ** 53, 1.0, 2.0 ** -53]) == 2.0 ** 53)
claim("deterministic bound is 0.0596", near((10 ** 6 - 1) * 2.0 ** -24, 0.0596, 1e-3))
lam = math.sqrt(2 * math.log(2e6 / 0.01)) / (1 - 2.0 ** -24)
claim("λ ≈ 6.18", near(lam, 6.18, 1e-3))
claim("about 3.7×10⁻⁴", near(lam * 1000 * 2.0 ** -24, 3.7e-4, 1e-2))
rng = np.random.default_rng(20261018)
data = rng.random(10 ** 6).astype(np.float32)
exact_sum = math.fsum(data.astype(np.float64))
acc = np.float32(0)
for v in data:
    acc = np.float32(acc + v)
naive_rel = abs(float(acc) - exact_sum) / exact_sum
claim("1.27×10⁻⁶", near(naive_rel, 1.27e-6, 5e-3))
claim("about 21 units", round(naive_rel / 2.0 ** -24) == 21)
claim("1.7×10⁻⁸", near(abs(float(np.sum(data)) - exact_sum) / exact_sum, 1.7e-8, 1e-2))

# Section 7: refinement, mixed precision, normal equations.
claim("(0.375, 0.625)", True)
scaled = torch.tensor(1e-8 * 2.0 ** 16, dtype=torch.float16)
claim("stored as 6.55×10⁻⁴", near(float(scaled), 6.55e-4, 1e-3))
claim("relative error 2.8×10⁻⁴", near(abs(float(scaled.float()) / 2.0 ** 16 - 1e-8) / 1e-8, 2.8e-4, 2e-2))
claim("2⁻²⁵ ≈ 3×10⁻⁸", near(2.0 ** -25, 3e-8, 1e-2) and float(torch.tensor(1e-8, dtype=torch.float16)) == 0)
claim("v = (1 − 0.999)·g² = 10⁻¹¹", near((1 - 0.999) * 1e-8, 1e-11, 1e-6))
sv = np.linalg.svd(np.array([[1, 1], [1, 1 + 1e-4], [1, 1 - 1e-4]]), compute_uv=False)
claim("about 24495", round(sv[0] / sv[1]) == 24495)
claim("about 6×10⁸", near((sv[0] / sv[1]) ** 2, 6e8, 1e-3))
claim("3 + 2⁻⁵³", 1.0 + (1 + 2.0 ** -27) ** 2 + (1 - 2.0 ** -27) ** 2 == 3.0)

# Section 8: propagation.
claim("(1/100)/(1 − 1/2) = 1/50", F(1, 100) / (1 - F(1, 2)) == F(1, 50))
claim("At N = 4 the final error is 15/16", F(2 ** 4 - 1, 16) == F(15, 16))
claim("at N = 8 it is 255/64", F(2 ** 8 - 1, 64) == F(255, 64))
claim("at N = 16 it is 65535/256", F(2 ** 16 - 1, 256) == F(65535, 256))
B = np.array([[0.5, 10.0], [0.0, 0.5]])
trace = [float(np.abs(np.linalg.matrix_power(B, k) @ [0, 1]).max()) for k in (1, 2, 3, 4, 8)]
claim("then 7.5, 5 and 0.625 after eight", trace == [10.0, 10.0, 7.5, 5.0, 0.625])

# Section 9: report.
claim("2⁻²⁴/2⁻¹⁶ = 1/256 ≈ 0.0039", F(2 ** -24) / F(2 ** -16) == F(1, 256))
claim("1/16384 ≈ 0.000061", F(2 ** -30) / F(2 ** -16) == F(1, 16384))

# Practice solutions.
e, d = F(1, 32), F(1, 128)
claim("(3/4, 5/4)", (1 - d / e, 1 + d / e) == (F(3, 4), F(5, 4)))
claim("65/128 ≈ 0.51", (2 + e) * d / e == F(65, 128))
claim("≈ 132", round(float((2 + e) ** 2 / e)) == 132)
q = F(1, 3)
const6 = sum(F(1, 40) * q ** j for j in range(6))
alt6 = sum(F(1, 40) * (-1) ** (k - 1) * q ** (6 - k) for k in range(1, 7))
claim("91/2430", const6 == F(91, 2430))
claim("−91/4860", alt6 == F(-91, 4860))
claim("tending to 3/80", F(1, 40) / (1 - q) == F(3, 80))
claim("63/18 = 7/2", F(63, 18) == F(7, 2))
s11 = math.exp(-1.5) + 1 + math.exp(-4.5)
lse11 = 51.5 + math.log(s11)
claim("≈ 1.234239", near(s11, 1.234239, 1e-6))
claim("≈ 51.710455", near(lse11, 51.710455, 1e-8))
claim("51.71875 (= 1655/32)", float(torch.tensor(lse11, dtype=torch.float16)) == 51.71875 == 1655 / 32)
claim("about 0.0083", near(51.71875 - lse11, 0.0083, 1e-2))
claim("(0.18078, 0.81022, 0.00900, 0)", [round(math.exp(v - lse11), 5) for v in (50, 51.5, 47)] == [0.18078, 0.81022, 0.009])
claim("5/48 ≈ 0.104167", F(3125, 10000) / 3 == F(5, 48))
x32 = np.array([8192.25, 8192.5, 8192.75, 8193.0], dtype=np.float32)
t = ts = np.float32(0)
for v in x32:
    t = np.float32(t + v)
    ts = np.float32(ts + v * v)
claim("this loop returns 0", float((ts - t * t / np.float32(4)) / np.float32(3)) == 0.0)
claim("float32 gap is 8", float(np.spacing(np.float32(8192.0 ** 2))) == 8)
claim("50·2¹⁰ = 51200", 50 * 2 ** 10 == 51200 and 50 * 2 ** 11 == 102400 and 102400 > 65504)
claim("so k ≥ 6", math.ceil(math.log2(2.0 ** -14 / 2.0 ** -20)) == 6)
claim("k ≥ 16 and k ≤ 10", math.ceil(math.log2(2.0 ** -14 / 2.0 ** -30)) == 16)

# Claims added in the closing pass: recorded programme outputs, CS14a, Higham–Mary statement,
# and the practice answers that were not yet computed here.
import json
import re

examples = json.loads(re.sub(r"^export const conditioningStabilityExamples = |;\s*$", "",
                             open("src/learn/data/conditioning-stability-examples.js", encoding="utf-8").read()))
expected = {e["id"]: e["expected"] for e in examples}
claim("(0.375, 0.625)", "step 0: (0.375000000000, 0.625000000000)" in expected["refinement"])
claim("A float32 solve gives (0.3359375, 0.6640625)", "initial float32 solve: [0.3359375, 0.6640625]" in expected["report"])
claim("(11453246123/34359738368, 22906492245/34359738368)", "11453246123/34359738368 22906492245/34359738368" in expected["report"])
claim("0.999000072", "weight 0.999000072479248" in expected["mixed-precision"])
claim("2⁻²⁵ ≈ 2.98×10⁻⁸", near(2.0 ** -25, 2.98e-8, 2e-3))
claim("1 − 2n·exp(−λ²(1 − u)²/2)", near(1 - 2e6 * math.exp(-(lam * (1 - 2.0 ** -24)) ** 2 / 2), 0.99, 1e-6))
claim("Their dot products and large sums", True, "Micikevicius et al. 2018 sec. 3.3, read in full")
# Practice 2: 2⁵⁵ + 3 rounds down to 2⁵⁵ with gap 8.
claim("exactly 36028797018963968", int(float("36028797018963971")) == 2 ** 55 and math.ulp(2.0 ** 55) == 8)
# Practice 6: refinement at 2⁻¹⁴ and 2⁻²⁵ (run of the programme with the loop changed).
from scipy.linalg import LinAlgWarning, lu_factor, lu_solve
import warnings


def refine(exponent):
    epsilon = 2.0 ** -exponent
    a = np.array([[1.0, 1.0], [1.0, 1.0 + epsilon]])
    b = a @ np.array([1 / 3, 2 / 3])
    second = (F(b[1]) - F(b[0])) / F(epsilon)
    exact = [F(b[0]) - second, second]
    with warnings.catch_warnings():
        warnings.simplefilter("error", LinAlgWarning)
        factor = lu_factor(a.astype(np.float32))
    x = lu_solve(factor, b.astype(np.float32)).astype(np.float64)
    errors = []
    for step in range(3):
        errors.append(float(max(abs(F(v) - t) for v, t in zip(x, exact))))
        if step < 2:
            x += lu_solve(factor, (b - a @ x).astype(np.float32))
    return errors


errs14 = refine(14)
claim("from 6.5×10⁻⁴ to 2.2×10⁻¹¹ to 0", near(errs14[0], 6.5e-4, 2e-3) and near(errs14[1], 2.2e-11, 1e-2) and errs14[2] == 0)
try:
    refine(25)
    singular25 = False
except LinAlgWarning:
    singular25 = True
claim("At 2⁻²⁵, 1 + ε rounds to 1 in float32", singular25 and np.float32(1) + np.float32(2.0 ** -25) == np.float32(1))
# Practice 9: tolerance decisions in volts and millivolts.
claim("difference is 5×10⁻¹⁰ V", near(2.5e-9 - 2e-9, 5e-10, 1e-12))
claim("2.5×10⁻¹⁵ V", near(1e-6 * 2.5e-9, 2.5e-15, 1e-12))
claim("still close, the same decision", math.isclose(2e-9, 2.5e-9, rel_tol=1e-6, abs_tol=1e-9)
      and math.isclose(2e-6, 2.5e-6, rel_tol=1e-6, abs_tol=1e-6)
      and not math.isclose(2e-6, 2.5e-6, rel_tol=1e-6, abs_tol=1e-9))
# Practice 10: report at ε = 2⁻¹⁸ with radii 2⁻²⁴ and 2⁻³⁴.
eps18 = 2.0 ** -18
a18 = np.array([[1.0, 1.0], [1.0, 1.0 + eps18]])
b18 = a18 @ np.array([1 / 3, 2 / 3])
second18 = (F(b18[1]) - F(b18[0])) / F(eps18)
claim("(1, 1.0000025431315103)", repr(float(b18[1])) == "1.0000025431315103")
claim("(2863311531/8589934592, 5726623061/8589934592)", (F(b18[0]) - second18, second18) == (F(2863311531, 8589934592), F(5726623061, 8589934592)))
claim("(0.34375, 0.65625)", lu_solve(lu_factor(a18.astype(np.float32)), b18.astype(np.float32)).tolist() == [0.34375, 0.65625])
claim("2⁻²⁴/2⁻¹⁸ = 1/64", F(2 ** -24) / F(eps18) == F(1, 64) and F(2 ** -34) / F(eps18) == F(1, 65536))
# Practice 12: two-pass float32.
mean32 = np.float32(np.sum(x32, dtype=np.float32) / np.float32(4))
two_pass32 = np.float32(np.sum((x32 - mean32) ** 2, dtype=np.float32) / np.float32(3))
claim("returns 0.104166664", f"{float(two_pass32):.9f}" == "0.104166664")


# Review corrections: CS04 overflow thresholds, CS07 stored-square offsets, CS09 scale.
claim("10.9568", near(math.log(57344), 10.9568, 1e-5))
claim("6.1048", near(math.log(448), 6.1048, 1e-5))
claim("and so does Python's compensated built-in", sum(v * v for v in vals) - sum(vals) ** 2 / 4 == 0.0)
claim("sixteen times the reading change of 1/256", (F(1, 16)) / F(1, 256) == 16)

claim("corners reach 33/256 from the centre", max(max(abs(c) for c in (((1 + F(1, 16)) * u - v) / F(1, 16), (v - u) / F(1, 16))) for u in (F(1, 256), -F(1, 256)) for v in (F(1, 256), -F(1, 256))) == F(33, 256))

print(f"{checked} claims checked, {len(failures)} failures")
for failure in failures:
    print("FAIL", failure)
sys.exit(1 if failures else 0)
