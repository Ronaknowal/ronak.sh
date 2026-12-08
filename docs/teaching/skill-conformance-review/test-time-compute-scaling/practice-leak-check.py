"""Recompute the changed practice answers and check that no lab state, body text or
bundled program output gives them away.

python -B practice-leak-check.py   (run from the repository root)
"""
from fractions import Fraction as F
from itertools import product
from math import comb
from pathlib import Path
import json
import subprocess
import sys

ROOT = Path.cwd()
BUNDLE = ROOT / "public/learn/examples/test-time-compute"
sys.path.insert(0, str(BUNDLE))
from selection import Candidate, canonical_answer, select  # noqa: E402

lesson = (ROOT / "docs/teaching/llm-architecture-training/test-time-compute-scaling/lesson.md").read_text("utf8")
body = lesson.split("## 15. Practice")[0]
results, failures = {}, []


def check(name, ok):
    results[name] = ok
    if not ok:
        failures.append(name)


# Practice 1: p = 0.23, ten attempts. D04 reaches p on a 0.05 grid and N <= 8 only.
p1 = 1 - 0.77 ** 10
results["p1_iid"] = round(p1, 5)
lab_p = [round(0.05 * i, 2) for i in range(21)]
check("p1 unreachable in D04", 0.23 not in lab_p)
check("p1 answer not in body", "0.92673" not in body and ".9267" not in body)

# Practice 3: parser groups.
texts = ["1.5", "3/2", "Answer: 6/4", "Answer: 9, no wait. Answer: 1.5", "1.5 kg", "3/0", "Answer: 7/2"]
keys = [canonical_answer(t) for t in texts]
results["p3_keys"] = keys
check("p3 groups", keys == ["3/2", "3/2", "3/2", "3/2", None, None, "7/2"])
vote = select([Candidate(str(i), t) for i, t in enumerate(texts)], "vote")
check("p3 plurality 3/2", vote["answer"] == "3/2" and vote["valid"] == 5)

# Practice 5: best, summed and mean.
pool = [Candidate("a", "12", .35), Candidate("b", "9", .6), Candidate("c", "12", .45)]
p5 = {m: select(pool, m)["answer"] for m in ("best", "weighted", "mean")}
results["p5"] = p5
check("p5 answers", p5 == {"best": "9", "weighted": "12", "mean": "9"})

# Practice 7: three-proposal tree; D09/D10 draw the fixed two-branch PRM tree only.
local = {"P": .5, "Q": .8, "R": .7, "P1": .9, "P2": .2, "Q1": .5, "Q2": .4, "R1": .6, "R2": .3}
kept = sorted("PQR", key=lambda n: -local[n])[:2]
leaves = {c: local[n] * local[c] for n in kept for c in (n + "1", n + "2")}
best = max(leaves, key=leaves.get)
results["p7"] = {"depth1_scored": 3, "depth2_scored": 3 + len(leaves), "selected": best, "product": round(leaves[best], 2)}
check("p7 selection", best == "R1" and round(leaves[best], 2) == 0.42)
check("p7 not in body", "0.42" not in body and " R1" not in body)

# Practice 13: second allocation table; D17 table is fixed.
P, Q = [F(45), F(60), F(85)], [F(25), F(55), F(60)]


def alloc(a, b, budget, overhead):
    best = None
    for i, j in product(range(3), range(3)):
        if i + j + overhead <= budget and (best is None or a[i] + b[j] > best[0]):
            best = (a[i] + b[j], [i, j])
    return best


p13 = [alloc(P, Q, 2, 0), alloc(P, Q, 2, 1), alloc(P, [F(25), F(55), F(80)], 2, 0)]
results["p13"] = [(float(v / 100), c) for v, c in p13]
check("p13 answers", [c for _, c in p13] == [[1, 1], [0, 1], [0, 2]])
A, B = [40, 70, 75], [20, 35, 65]
lab_values = {F(A[i] + B[j], 100) for i in range(3) for j in range(3)} | {F(A[i] + B[j], 200) for i in range(3) for j in range(3)}
check("p13 answers unreachable in D17", all(v / 100 not in lab_values and v / 200 not in lab_values for v, _ in p13))

# Practice 15: counters 240 / 190; D20 and the body use 100 / 70.
check("p15 not in body", "240" not in body and "190" not in body)

# Practice 10: n = 10, c = 3, k = 3; the D22 drawing uses n = 8, c = 2, k = 2.
results["p10"] = str(1 - F(comb(7, 3), comb(10, 3)))
check("p10 value", results["p10"] == "17/24")

# Bundled program outputs must not contain the changed answers.
outputs = ""
for prog in ["selection.py", "probability.py", "decision_risk.py", "budgeting.py", "allocation.py",
             "budget_controller.py", "revision.py", "provider_contracts.py"]:
    outputs += subprocess.run([sys.executable, "-B", prog], cwd=BUNDLE, capture_output=True, text=True, check=True).stdout
outputs += subprocess.run([sys.executable, "-B", "search_budget.py", "--prm-dir", "prerequisite"], cwd=BUNDLE,
                          capture_output=True, text=True, check=True).stdout
for needle in ["0.92673", '"3/2"', '"7/2"', "1.15", "1.25", "240", "190", "17/24", "0.70833"]:
    check(f"program outputs omit {needle}", needle not in outputs)
verify = (BUNDLE / "verify_finite.py").read_text("utf8")
for needle in ["6/4", "3/2", "7/2", "\"12\"", ".45"]:
    check(f"verify_finite.py omits {needle}", needle not in verify)

print(json.dumps({"results": results, "failures": failures}, indent=1, default=str))
sys.exit(1 if failures else 0)
