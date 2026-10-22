"""Practice leak check for the Conditioning lesson (skill-conformance corrections, r4).

For every practice task, search everything a learner sees outside the practice section for its
answers and for its distinctive inputs or phrases: the lesson body before section 10, the
drawings, the labs (including every value a control can reach, listed in the models), the
programme code and the programmes' recorded outputs. Run with `python -B` from the app root.
"""
import json
import re
import sys

sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding="utf-8")
topic = open("src/learn/data/topics/conditioning-stability-numerical-analysis.jsx", encoding="utf-8").read()
body = topic.split('data-lesson-ending="practice"')[0]
examples = json.loads(re.sub(r"^export const conditioningStabilityExamples = |;\s*$", "",
                             open("src/learn/data/conditioning-stability-examples.js", encoding="utf-8").read()))

def visible_js(path):
    """Source with // and /* */ comments removed: comments never reach the learner."""
    text = open(path, encoding="utf-8").read()
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"(^|\s)//[^\n]*", r"\1", text)


surfaces = {
    "lesson body": body,
    "drawings": visible_js("src/learn/components/lesson-labs/ConditioningReadingDrawings.jsx"),
    "labs": visible_js("src/learn/components/lesson-labs/ConditioningReadingLabs.jsx"),
    "models": visible_js("src/learn/data/conditioning-reading-models.js"),
    "programme code": "\n".join(e["code"] for e in examples),
    "programme outputs": "\n".join(e["expected"] for e in examples),
}

# Each practice: strings that would give away its answer or reproduce its exact setup. Values
# that recur with an unrelated meaning are written with their practice context instead
# (e.g. 1/32 is also the toy format's subnormal gap, 2⁻²⁵ also float16's underflow threshold,
# 1/3 also the thirds used to build the readings, 1/65536 also a nonnormal-trace entry).
practice = {
    1: ["29/32", "31/32", "[1/2, 1)", "1.110×2⁻¹", "1.111×2⁻¹", "gap of 1/16", "7/8 (1.110"],
    2: ["36028797018963971", "36028797018963968", "2⁵⁵"],
    3: ["ε = 1/32", "1/128", "3/4, 5/4", "65/128"],
    4: ["diag(1, 10⁻³)", "= 1/2000", "1/2000,", "1/2000.", "x₁/2000"],
    5: ["5.0, -1e16", "5.0, −1e16", "1e16, 5", "10¹⁶ + 5", "[1.0, -1.0]", "[1.0, −1.0]"],
    6: ["2⁻¹⁴ and 2⁻²⁵", "separation 2⁻¹⁴", "6.5×10⁻⁴", "2.2×10⁻¹¹", "6.51042e-04", "exponent: 14", "exponent: 25"],
    7: ["q = 1/3", "1/40", "91/2430", "91/4860", "3/80"],
    8: ["1/18", "63/18", "e₆ = 7/2", "N=6,", "N = 6 "],
    9: ["2.5×10⁻⁹", "2.5e-09", "5×10⁻¹⁰", "2.5×10⁻¹⁵"],
    10: ["2⁻¹⁸", "2**-18", "2⁻³⁴", "2863311531", "0.34375", "amount radius=1/64"],
    11: ["(50, 51.5, 47", "51.710455", "51.71875", "0.81022", "1.234239"],
    12: ["8192.25", "8192.625", "5/48", "0.104166664"],
    13: ["2⁻²⁰ and", "smallest gradient", "k ≥ 6", "k ≤ 10", "51200"],
}

found = []
# Reachable lab states: the rounding lab's input is n/64 for n = 64..255, so [1, 4) only.
reachable = {n / 64 for n in range(64, 256)}
for value, text in [(29 / 32, "29/32"), (31 / 32, "31/32")]:
    if value in reachable:
        found.append((1, text, "rounding lab slider"))
for number, needles in practice.items():
    for needle in needles:
        for name, text in surfaces.items():
            if needle in text:
                found.append((number, needle, name))

for number, needle, name in found:
    print(f"practice {number}: {needle!r} appears in {name}")
print(f"{sum(len(v) for v in practice.values())} needles x {len(surfaces)} surfaces; {len(found)} hits")
sys.exit(1 if found else 0)
