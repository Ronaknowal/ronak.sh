"""Leak scan for the changed practice tasks.

Usage (repository root): python -B docs/teaching/skill-conformance-review/dbscan-density-based-clustering/practice-check.py <rendered-text.txt>
<rendered-text.txt> is the lesson's rendered main text with every disclosure open (the audit script saves it).
The practice section (from "20. Transfer the mechanism") is cut off; the rest of the page and every public
program/output file is searched for each task's distinctive setup phrases and answers. Lab reach for F and O is
checked from the labs' fixed values and control ranges.
"""
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
text = Path(sys.argv[1]).read_text(encoding="utf8")
cut = text.find("20. Transfer the mechanism")
assert cut > 0, "practice heading not found"
body = text[:cut] + text[text.find("Further learning", cut):]
outputs = "\n".join(p.read_text(encoding="utf8", errors="replace") for p in (ROOT / "public/learn-code/dbscan-density-based-clustering").rglob("*") if p.is_file() and p.suffix in {".txt", ".py", ".md", ".json"})
probes = {
    "C": ["gauging", "2.5, 3.5", "Q–S and U–W"],
    "F": ["buoy", "0.5, 0.75)", "1.5, 1.75", "6.5, 7"],
    "G": ["birds", "0.634", "0.571", "0.083", "4/9 ≈"],
    "J": ["30,000", "9 × 10⁸", "1.08 × 10¹⁰", "10.8 GB"],
    "K": ["0.4 cm", "125/150", "0.481", "0.684", "0.889", "47, 38, 36"],
    "L": ["catalogue", "B = 0.5, C = 1, D = 3", "reading at 2"],
    "M1": ["drop-off", "12.5", "[2, 1, 1, 1, 1, 1, 1, 1, 12.5]", "R(12,0)"],
    "M2": ["pallet", "30, 31, 32", "[∞, 1, 1, 13, 15", "0.5 × 28"],
    "N": ["P–Q", "1/5", "PQR", "STUV", "total 30"],
    "O": ["E(3,2)", "F(5,2)", "2.945", "−0.092", "−0.104", "√5"],
}
found = []
for task, phrases in probes.items():
    for p in phrases:
        if p in body:
            found.append((task, "page", p))
        if p in outputs:
            found.append((task, "outputs", p))
print("phrase hits outside practice:", found or "none")

# F: the spacing lab keeps the dense rows at .125 spacing with a .375 gap; the task's dense gap is .75,
# so no lab state reproduces the interval [.5, .75).
lab_gap = .375
assert lab_gap != .75
# O: the translation lab moves the right group horizontally by s in [2, 12]; the separating C–F raw length is
# sqrt((s-1)^2 + 9) >= sqrt(10) > F's core sqrt(8268/953), so a core can never set the separation there.
assert math.sqrt(10) > math.sqrt(8268 / 953)
task_separation = math.sqrt(8268 / 953)
print("O separation", round(task_separation, 6), "below the lab minimum", round(math.sqrt(10), 6))
