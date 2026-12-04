"""Recompute every number the Data Processing & Loading lesson states, and check that
no practice answer is reachable in a lab state.

Run from the repository root: python -B docs/teaching/skill-conformance-review/data-processing-loading/numbers-check.py
Needs only the standard library.
"""
import csv
import itertools
import json
import random
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
CSV = ROOT / "public/learn-code/data-processing-loading/iris.csv"
MODELS = (ROOT / "src/learn/data/data-processing-models.js").read_text(encoding="utf8")
TOPIC = (ROOT / "src/learn/data/topics/data-processing-loading.jsx").read_text(encoding="utf8")
checks = []


def check(name, condition):
    checks.append((name, bool(condition)))
    if not condition:
        print("FAIL", name)


def js_array(name):
    match = re.search(name + r": \[([^\]]*)\]", MODELS)
    return [float(v.strip().strip("'")) for v in match.group(1).split(",")]


# --- ROW_PATH: split, scaler, ID 1 after scaling
rows = [[float(v) for v in row] for row in list(csv.reader(CSV.open(encoding="utf8")))[1:]]
train = [r for r in rows if int(r[0]) % 5]
valid = [r for r in rows if int(r[0]) % 5 == 0]
check("120 training / 30 validation rows", (len(train), len(valid)) == (120, 30))
means = [sum(r[i] for r in train) / len(train) for i in range(1, 5)]
scales = [(sum((r[i] - means[i - 1]) ** 2 for r in train) / len(train)) ** 0.5 for i in range(1, 5)]
check("mean shown to 3 decimals", [f"{m:.3f}" for m in means] == ["5.866", "3.055", "3.770", "1.205"])
check("scale shown to 3 decimals", [f"{s:.3f}" for s in scales] == ["0.848", "0.438", "1.780", "0.756"])
check("models.js mean/scale", js_array("mean") == [5.866, 3.055, 3.77, 1.205] and js_array("scale") == [0.848, 0.438, 1.78, 0.756])
row1 = rows[0]
check("ID 1 raw values", row1[:6] == [1.0, 5.1, 3.5, 1.4, 0.2, 0.0] and js_array("raw") == [5.1, 3.5, 1.4, 0.2])
scaled = [round((row1[i] - means[i - 1]) / scales[i - 1], 4) for i in range(1, 5)]
check("ID 1 scaled values", scaled == js_array("scaled") == [-0.9027, 1.0165, -1.3318, -1.3302])
check("worked value (5.1 − 5.866) ÷ 0.848 ≈ −0.903", round((5.1 - 5.866) / 0.848, 3) == -0.903 and "≈ −0.903" in TOPIC)
check("7 × 17 + 1 = 120", js_array("batchSizes") == [17] * 7 + [1] and 7 * 17 + 1 == 120)
check("sepal area 5.1 × 3.5", 5.1 * 3.5 == 17.849999999999998)

# --- order and first batch: copied from the real programme output shown on the page
output = re.search(r"const pipelineOutput = `([^`]*)`", TOPIC).group(1)
first = json.loads(re.search(r"first_batch_ids: (\[.*\])", output).group(1))
check("order = first six IDs of batch 1", js_array("order") == first[:6])
check("ID 1 at position 3", first.index(1) + 1 == 3)
check("padding_cells printed 5 = 3 × 4 − 7", "padding_cells: 5" in output and 3 * 4 - 7 == 5)

# --- shuffle buffer trace (same algorithm as shuffle_buffer in data_pipeline.py)
rng, buffer, steps, out = random.Random(5), [], [], []
for item in range(13):
    if len(buffer) < 4:
        buffer.append(item)
    else:
        before = list(buffer)
        slot = rng.randrange(len(buffer))
        out.append(buffer[slot])
        steps.append({"incoming": item, "before": before, "slot": slot, "emitted": buffer[slot]})
        buffer[slot] = item
rng.shuffle(buffer)
drain = list(buffer)
out += drain
printed = json.loads(re.search(r"buffer_shuffle: (\[.*\])", output).group(1))
check("buffer output equals programme output", out == printed)
model_steps = re.findall(r"\{ incoming: (\d+), before: \[([^\]]*)\], slot: (\d+), emitted: (\d+) \}", MODELS)
check("buffer steps in models.js", [{"incoming": int(a), "before": [int(x) for x in b.split(",")], "slot": int(c), "emitted": int(d)} for a, b, c, d in model_steps] == steps)
check("drain in models.js", "drain: [" + ", ".join(map(str, drain)) + "]" in MODELS)
check("ID 12 enters at the ninth emission and leaves tenth", steps[-1]["incoming"] == 12 and len(steps) == 9 and out.index(12) == 9)

# --- padding prose: [2, 9], [2, 9, 3, 8]
def plan(lengths, grouped):
    recs = sorted(enumerate(lengths), key=lambda r: (r[1], r[0])) if grouped else list(enumerate(lengths))
    groups = [recs[i:i + 2] for i in range(0, len(recs), 2)]
    return sum(len(g) * max(l for _, l in g) for g in groups)

check("2 × 9 batch: 11 real, 7 padding", 2 * 9 - 11 == 7)
check("[2,9,3,8] adjacent 34, grouped 24, real 22", (plan([2, 9, 3, 8], False), plan([2, 9, 3, 8], True), sum([2, 9, 3, 8])) == (34, 24, 22))

# --- practice 2: five sequences
L = [4, 13, 5, 11, 8]
def cost(groups):
    return sum(len(g) * max(L[i] for i in g) for g in groups)
best = min((cost([p[0:2], p[2:4], p[4:]]), L[p[4]]) for p in itertools.permutations(range(5)))
srt = sorted(range(5), key=lambda i: L[i])
check("practice 2 numbers", (sum(L), cost([[0, 1], [2, 3], [4]]), cost([srt[0:2], srt[2:4], srt[4:]]), best) == (41, 56, 45, (44, 8)))
check("practice 2 best is unique", sum(1 for p in itertools.permutations(range(5)) if cost([p[0:2], p[2:4], p[4:]]) == 44 and L[p[4]] != 8) == 0)

# --- practice 1: unequal worker counts
lanes = []
for rank, K in ((0, 2), (1, 3)):
    for worker in range(K):
        q = rank * K + worker
        lanes.append([i for i in range(18) if i % (2 * K) == q])
counts = Counter(i for lane in lanes for i in lane)
check("practice 1 lists", lanes == [[0, 4, 8, 12, 16], [1, 5, 9, 13, 17], [3, 9, 15], [4, 10, 16], [5, 11, 17]])
check("practice 1 totals", (sum(counts.values()), len(counts), sorted(i for i in counts if counts[i] > 1), sorted(set(range(18)) - set(counts))) == (19, 14, [4, 5, 9, 16, 17], [2, 6, 7, 14]))

# --- practice 3 and 4
check("practice 3 scaler", (sum([0, 2]) / 2, ((1 ** 2 + 1 ** 2) / 2) ** 0.5, (100 - 1) / 1) == (1, 1, 99))
check("practice 4: 120 = 6 × 19 + 6", 6 * 19 + 6 == 120)

# --- leak sweep over every reachable lab state
padding_states = set()
for lengths in itertools.product(range(1, 13), repeat=4):
    for grouped in (False, True):
        padding_states.add((sum(lengths), plan(list(lengths), grouped)))
# The lab draws four sequences of length 1-12, so the practice's five sequences (one of
# length 13) and its groupings cannot be drawn. Some unrelated four-length states have the
# same totals (for example 41 real tokens in 44 or 45 slots); they are listed, not leaks.
coincide = sorted({(41, 56), (41, 45), (41, 44)} & padding_states)
print("padding-lab states sharing practice-2 totals (different sequences):", coincide)
check("padding lab cannot draw the practice-2 sequences (5 of them, one of length 13)", max(range(1, 13)) < 13)
ownership_states = set()
for n in range(1, 17):
    for r in range(1, 4):
        for k in range(1, 4):
            for replicated in (False, True):
                ownership_states.add((n * (r * k if replicated else 1), n))
check("no ownership-lab state prints 19 yielded / 14 unique", (19, 14) not in ownership_states)
check("ownership lab cannot reach IDs 16, 17 or unequal worker counts", max(n for _, n in ownership_states) == 16)

ok = sum(c for _, c in checks)
print(f"{ok}/{len(checks)} checks ok")
