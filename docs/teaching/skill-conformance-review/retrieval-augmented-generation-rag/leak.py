"""Practice leak check: answers and setup phrases against the rendered body (practice
section removed), every lab readout state and every programme output.

python -B leak.py <body.txt> [readouts.json ...]
body.txt: innerText of the lesson without the practice section (from the browser).
readouts.json: gridsweep output files whose labs.*.texts hold every readout state.
"""
import json
import sys
from pathlib import Path

CODE = Path(__file__).resolve().parents[4] / "public" / "learn-code" / "rag"
NEEDLES = {
    1: ["0.431", "0.580", "0.505", "0.375", "0.946", "renew a loan", "laptop charger", "university library"],
    2: ["tenancy", "words 395", "395", "452", "O = 57", "441–590", "331–480", "110 words"],
    3: ["0.03226", "0.03202", "0.03126", "2/3", "7/10", "dairy-free", "recipe"],
    4: ["6,144", "6144", "4,204", "4,165", "3,915", "4,305", "4,320", "legal assistant"],
    5: ["34 + 31", "166", "118 answers", "bank’s internal", "200 labelled questions"],
    6: ["209 chunks", "156 chunks", "107 chunks", "90 chunks", "19.5", "25.0 words", "33.8", "35.7", "sentence_pack_overlap"],
    7: ["clinic", "3,000 pages", "800 words", "4,096"],
}
texts = {"body": Path(sys.argv[1]).read_text(encoding="utf-8")}
for f in sys.argv[2:]:
    data = json.loads(Path(f).read_text(encoding="utf-8"))
    for lab, v in data.get("labs", {}).items():
        texts[f"{Path(f).name}:{lab}"] = "\n".join(v.get("texts", []))
for f in sorted(CODE.iterdir()):
    if f.suffix in (".txt", ".md", ".py", ".json"):
        texts[f.name] = f.read_text(encoding="utf-8")
hits = [(n, needle, where) for n, needles in NEEDLES.items() for needle in needles
        for where, t in texts.items() if needle in t]
for h in hits:
    print("practice %d: %r found in %s" % h)
print(f"{len(hits)} hits over {len(texts)} texts")
