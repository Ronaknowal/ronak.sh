"""Practice-leak check for the active-learning lesson.

Usage: python -B practice-leak-check.py <page-text.txt>
The text file is the rendered page's innerText with every disclosure closed.
1. Every practice setup or answer phrase must appear only inside section 9.
2. Every reachable lab number is enumerated exactly and compared with each practice answer.
"""
import itertools
import math
import sys

text = open(sys.argv[1], encoding="utf-8").read()
start = text.index("9. Practice: justify the next question")
end = text.index("10. Other ways to learn")
body = text[:start] + text[end:]

phrases = [
    "2, 3, 5, 6 and 9", "0.1, 0.1, 0.2, 0.3 and 0.3", "x = 5.5", "2.8", "2.4", "3.1", "valve",
    "1/7", "6/7", "0.410116", "0.142857", "0.714286",
    "[0.8, 0.1, 0.1]", "0.639032", "0.459580", "ln 3", "1.098612",
    "(5, 0.2)", "(5.1, 0)", "(0, −2)", "0.223607", "0.692569", "0.688532", "0.189585", "0.483", "0.548", "0.953", "5.003998",
    "0.99", "1.98", "0.0396",
    "batches of 5", "15, 20, 25 and 30", "10, 15, 20, 25",
    "radiolog", "40% fewer", "300 images",
    "--budget 15",
]
import re
leaks = [p for p in phrases if re.search(r"(?<![\d.])" + re.escape(p) + r"(?![\d.]?\d)", body)]

H = lambda ps: -sum(p * math.log(p) for p in ps if p > 0)
answers = {"0.410116": 0.410116, "0.142857": 0.142857, "0.714286": 0.714286, "0.189585": 0.189585, "0.639032": 0.639032, "0.459580": 0.459580, "1.098612": 1.098612,
           "0.223607": 0.223607, "0.0396": 0.0396, "0.692569": 0.692569, "0.688532": 0.688532}
committee_hits = set()
grid = [i / 100 for i in range(101)]
for a, b in itertools.product(grid, grid):
    members = [[a, 1 - a], [b, 1 - b]]
    mean = [(a + b) / 2, 1 - (a + b) / 2]
    values = [H(mean), (H(members[0]) + H(members[1])) / 2, H(mean) - (H(members[0]) + H(members[1])) / 2, H(members[0])]
    for name, target in answers.items():
        if any(abs(round(v, 6) - target) < 5e-7 for v in values):
            committee_hits.add(name)
threshold_values = sorted({round((m0 * m0 + (M - m0) ** 2) / M, 6) for M in range(1, 9) for m0 in range(M + 1)})
weights = dict(zip([2, 3, 5, 6, 9], [0.1, 0.1, 0.2, 0.3, 0.3]))
practice1 = []
for x in (4, 5.5, 7):
    ones = [t for t in weights if x >= t]
    p1 = sum(weights[t] for t in ones)
    practice1.append(round(p1 * len(ones) + (1 - p1) * (len(weights) - len(ones)), 6))
assert practice1 == [2.8, 2.4, 3.1], practice1
overlap = sorted(set(practice1) & set(threshold_values))
assert not overlap, overlap
print("phrase leaks outside practice:", leaks or "none")
print("committee lab states equal to a practice answer:", sorted(committee_hits) or "none")
print("threshold-lab expected-survivor values (every M <= 8):", threshold_values)
print("practice 1 expectations", practice1, "disjoint from the lab set:", not overlap)
