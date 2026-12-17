"""Practice leak check for the GAN Variants lesson (run with python -B from the repository root).

Searches every practice answer and distinctive setup phrase in: the lesson body outside the
practice section, the drawing and lab sources, every programme, printed output and saved JSON
of public/learn-code/gan-variants/, and (if given) the lab readouts collected by a browser
sweep (a JSON file with {"readouts": {lab: [text, ...]}}).
Usage: python -B leakcheck.py [sweep.json ...]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
topic = (ROOT / "src/learn/data/topics/gan-variants.jsx").read_text(encoding="utf-8")
body = topic.split('data-lesson-ending="practice"')[0] + topic.split('data-lesson-ending="further-learning"')[1]
sources = {"lesson body (outside practice)": body}
for name in ["GanVarDrawings.jsx", "GanVarLabs.jsx", "GanVarShared.jsx"]:
    sources[name] = (ROOT / "src/learn/components/lesson-labs" / name).read_text(encoding="utf-8")
sources["ganvar-model.js"] = (ROOT / "src/learn/data/ganvar-model.js").read_text(encoding="utf-8")
for f in sorted((ROOT / "public/learn-code/gan-variants").iterdir()):
    sources[f.name] = f.read_text(encoding="utf-8")
for extra in sys.argv[1:]:
    for lab, texts in json.loads(Path(extra).read_text(encoding="utf-8"))["readouts"].items():
        sources[f"{Path(extra).name}:{lab}"] = "\n".join(texts)

# (practice, answer values or setup phrases that must not appear outside the practice)
NEEDLES = [
    ("1 bus offsets", ["0.3466", "between 4 and 5", "bus arrival"]),
    ("2 package weights", ["package weights", "between 1 and 3 kg", "turns at 2 kg"]),
    ("3 WGAN-GP diagnosis", ["photographs of leaves", "f(real).mean() - f(fake).mean() + 10"]),
    ("4 transposed convolution", ["[[0, 3], [1, 0]]", "16 × 16 icons", "3.25]", "1.75, 2, 1.5"]),
    ("5 AdaIN", ["[[0, 4], [4, 8]]", "5.243", "3.243", "2.828"]),
    ("6 garden plans", ["garden", "0.21, 0.24", "path detector"]),
    ("7 house numbers", ["house numbers", "brick", "3 → 8", "5 → 6"]),
    ("8 moved generator", ["1.18 hours", "1.211", "0.6019", "0.430", "0.760", "0.4936", "0.5526"]),
]
hits = 0
for practice, needles in NEEDLES:
    for needle in needles:
        for name, text in sources.items():
            if needle in text:
                hits += 1
                i = text.index(needle)
                print(f"practice {practice}: '{needle}' found in {name}: ...{text[max(0, i - 60):i + 40]!r}")
print(f"{hits} hits across {len(sources)} sources")
