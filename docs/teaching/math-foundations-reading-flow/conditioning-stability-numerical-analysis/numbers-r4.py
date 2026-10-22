"""Recompute every number added or changed by the skill-conformance corrections (r4).

Run with `python -B` from the application root. Independent of the JavaScript models: each
value is recomputed here in exact arithmetic and compared with the strings on the page source
(topic manuscript, drawings, labs) or the programme output it is read from.
"""
import json
import math
import re
import sys
from fractions import Fraction as F

sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding="utf-8")
topic = open("src/learn/data/topics/conditioning-stability-numerical-analysis.jsx", encoding="utf-8").read()
drawings = open("src/learn/components/lesson-labs/ConditioningReadingDrawings.jsx", encoding="utf-8").read()
models = open("src/learn/data/conditioning-reading-models.js", encoding="utf-8").read()
examples = json.loads(re.sub(r"^export const conditioningStabilityExamples = |;\s*$", "",
                             open("src/learn/data/conditioning-stability-examples.js", encoding="utf-8").read()))
failures = []


def check(name, ok):
    print(("ok   " if ok else "FAIL ") + name)
    if not ok:
        failures.append(name)


def round_toy(x, bits=4):
    """Round a positive Fraction to `bits` significant bits, ties to even."""
    e = math.floor(math.log2(x))
    while F(2) ** e > x:
        e -= 1
    while F(2) ** (e + 1) <= x:
        e += 1
    gap = F(2) ** (e - bits + 1)
    k = x // gap
    lower, upper = k * gap, (k + 1) * gap
    r = x - lower
    if 2 * r > gap or (2 * r == gap and k % 2 == 1):
        return lower, upper, upper, 2 * r == gap
    return lower, upper, lower, 2 * r == gap


# Section 2 presets and prose.
for text, x, stored, tie in [("17/16", F(17, 16), F(1), True), ("19/16", F(19, 16), F(5, 4), True),
                             ("41/32", F(41, 32), F(5, 4), False), ("23/16", F(23, 16), F(3, 2), True)]:
    lo, up, got, t = round_toy(x)
    check(f"rounding preset {text} -> {stored} (tie={tie})", got == stored and t == tie)
check("41/32 = 1.28125 in prose", "41/32 = 1.28125 goes to 1.25" in topic and F(41, 32) == F("1.28125"))
check("presets in models", all(f"label: '{t}', n: {n}" in models for t, n in [("17/16", 68), ("19/16", 76), ("41/32", 82), ("23/16", 92)]))
# Every slider state is a multiple of 1/64 in [1, 4); its neighbours have one even last bit.
for n in range(64, 256):
    x = F(n, 64)
    lo, up, got, t = round_toy(x)
    if lo != x:
        lower_count = lo / (up - lo)
        upper_count = lower_count + 1
        if (lower_count % 2 == 0) == (upper_count % 2 == 0):
            failures.append(f"slider n={n}: neighbours share parity")
check("192 slider states: exactly one even neighbour each", not any(f.startswith("slider") for f in failures))

# Practice 1 (closure follow-up): the [1/2, 1) binade, a tie that rounds up across 1.
lo, up, got, t = round_toy(F(29, 32))
check("practice 1: 29/32 ties between 7/8 and 15/16 and rounds down to 7/8", t and (lo, up, got) == (F(7, 8), F(15, 16), F(7, 8)))
lo, up, got, t = round_toy(F(31, 32))
check("practice 1: 31/32 ties between 15/16 and 1 and rounds up to 1", t and (lo, up, got) == (F(15, 16), F(1), F(1)))
check("practice 1: significands 1.110×2⁻¹ (7/8), 1.111×2⁻¹ (15/16)", F(7, 8) == F(14, 8) / 2 and F(15, 16) == F(15, 8) / 2)
check("practice 1: cell of 1 is [31/32, 17/16]: 1/32 below, 1/16 above", (F(1) + F(9, 8)) / 2 == F(17, 16) and F(1) - F(31, 32) == F(1, 32))
check("practice 1 unreachable by the slider", F(31, 32) < F(64, 64))
check("practice 1 text", "Round 29/32 and 31/32" in topic and "rounds up to 1" in topic)


# Section 3: κ of √(1 + x) − 1.
def kappa(x):
    s = math.sqrt(1 + x)
    return (s + 1) / (2 * s)


check("κ(3) = 3/4", abs(kappa(3) - 0.75) < 1e-15)
check("κ → 1 at 0", abs(kappa(1e-12) - 1) < 1e-12)
check("κ unbounded at −1", kappa(-1 + 1e-12) > 1e5)
check("κ crosses 4 near x = −0.98 (s = 1/7)", abs(kappa(1 / 49 - 1) - 4) < 1e-12)

# Section 7: refinement errors at separation 2⁻²⁰ are read from the programme output.
refine = next(e for e in examples if e["id"] == "refinement")["expected"]
block = refine.split("separation exponent: 20")[1].split("separation exponent: 24")[0]
errs = [float(v) for v in re.findall(r"exact error=([0-9.e+-]+)", block)]
check("refinement errors 4.16667e-02, 1.39698e-09, 0", errs == [4.16667e-02, 1.39698e-09, 0.0])
check("drawing data match the programme", "error: 4.16667e-2" in models and "error: 1.39698e-9" in models)
check("labels 4.2×10⁻² and 1.4×10⁻⁹", f"{errs[0]:.1e}" == "4.2e-02" and f"{errs[1]:.1e}" == "1.4e-09")
ratio = errs[0] / errs[1]
check(f"first correction cuts by about 3×10⁷ (ratio {ratio:.3g})", 2.5e7 < ratio < 3.5e7 and "about 3×10⁷" in drawings)

# Section 8: consistent but unstable two-step method on y′ = 0.
for n in [2, 4, 8, 16]:
    h = F(1, n)
    y = [F(1), 1 + h * h]
    for _ in range(n - 1):
        y.append(3 * y[-1] - 2 * y[-2])  # f = 0
    e_final = y[n] - 1
    check(f"N = {n}: final error (2ᴺ − 1)/N² = {e_final}", e_final == F(2 ** n - 1, n * n))
    euler = [1 + h * h]
    for _ in range(n - 1):
        euler.append(euler[-1])  # yₙ₊₁ = yₙ + h·0
    check(f"N = {n}: Euler from the same y₁ ends at 1/N²", euler[-1] - 1 == F(1, n * n))
check("caption values 3/4, 15/16, 255/64, 65535/256", "3/4, 15/16, 255/64 and 65535/256" in drawings)
h = F(1, 8)
y = [F(1), 1 + h * h]
for _ in range(7):
    y.append(3 * y[-1] - 2 * y[-2])
for k in range(9):
    e = y[k] - 1
    if e != F(2 ** k, 64) - F(1, 64):
        failures.append(f"inset n={k}")
check("N = 8 inset: eₙ = 2ⁿ/64 − 1/64 = (2ⁿ − 1)/64", not any(f.startswith("inset") for f in failures))
check("e₈ = 255/64", y[8] - 1 == F(255, 64))
check("prose decomposition eₙ = h²·2ⁿ − h²", "(2ⁿ − 1)h² = h²·2ⁿ − h²" in topic)
check("practice 8 answer 7/2 not drawn", "7/2" not in drawings and "63/18" not in drawings)

print(f"{len(failures)} failures")
sys.exit(1 if failures else 0)
