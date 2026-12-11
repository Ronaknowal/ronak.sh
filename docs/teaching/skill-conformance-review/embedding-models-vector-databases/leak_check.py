"""Practice leak check: answers and setup phrases must not appear in the lesson body, drawing
labels, programme outputs or any reachable lab state.

Run: python -B leak_check.py <rendered page text with solutions removed> <lab readouts json> ...
The page text is the reader's innerText before <details> are opened (practice prompts are
visible, hints and solutions are not); the readouts file is written by the browser sweep.
"""
import json
import sys
from pathlib import Path

CODE = Path(__file__).resolve().parents[4] / "public" / "learn-code" / "embedding-models"

ANSWERS = {
    1: ["0.868", "0.127", "0.420", "0.388", "0.192", "0.881", "67%", "0.81, 0.77", "0.77 and 0.42"],
    2: ["0.99.", "0.31,", "0.45 × 2.2", "length 2.2", "1.6 and 2.4"],
    3: ["product search"],
    4: ["125,000", "5,208", "196.2", "0.59 GB", "3 million vectors", "M = 24"],
    5: ["215.2", "107.7", "56.5", "$700", "40 million", "5,380", "2,692", "1,412", "260.1"],
    6: ["4.8 million", "30,000 articles", "0.25%", "12 million articles"],
    7: ["compact()", "seed 3"],
}

body = Path(sys.argv[1]).read_text(encoding="utf-8")
start = body.find("14. Practice")
end = body.find("Further learning", start)
outside = body[:start] + body[end:]
labs = "\n".join(s for f in sys.argv[2:] for v in json.load(open(f, encoding="utf-8")).values() for s in v)
outputs = "\n".join(p.read_text(encoding="utf-8") for p in CODE.glob("*.stdout.txt"))
outputs += "\n".join(p.read_text(encoding="utf-8") for p in CODE.glob("*.py"))

hits = []
for task, needles in ANSWERS.items():
    for n in needles:
        for name, text in (("body", outside), ("labs", labs), ("programmes", outputs)):
            if n in text:
                i = text.find(n)
                hits.append((task, n, name, text[max(0, i - 50):i + 50].replace("\n", " ")))
for h in hits:
    print(h)
print(f"{len(hits)} possible leaks")
