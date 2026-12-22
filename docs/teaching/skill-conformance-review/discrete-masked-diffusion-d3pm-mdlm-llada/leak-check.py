"""python leak-check.py : looks for every practice answer in the lesson body, the programmes, their
output, the drawings' and labs' source and the numbers the labs can show. Prints hits only."""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parents[4]
page = (root / "src/learn/data/topics/discrete-diffusion.jsx").read_text(encoding="utf-8")
cut = page.index('data-lesson-ending="practice"')
body = page[:cut]
pub = root / "public/learn-code/discrete-diffusion"
programmes = "".join(f.read_text(encoding="utf-8") for f in pub.iterdir() if f.suffix in {".py", ".txt", ".md"})
labs = "".join(f.read_text(encoding="utf-8") for f in (root / "src/learn/components/lesson-labs/discrete-diffusion-reading-flow").iterdir())
numbers = []


def walk(x):
    if isinstance(x, (int, float)) and not isinstance(x, bool):
        numbers.extend(f"{x:.{d}f}" for d in (1, 2, 3, 4))
    elif isinstance(x, list):
        [walk(v) for v in x]
    elif isinstance(x, dict):
        [walk(v) for v in x.values()]


for name in ["toy-results.json", "toy-samplers.json", "text-results.json", "text-samples.json"]:
    walk(json.loads((pub / name).read_text(encoding="utf-8")))
answers = {
    "1": ["0.925", "0.625", "0.5875", "0.841", "0.114", "0.818", "0.182"],
    "2": ["6, 12 and 6"],
    "3": ["3.8625", "1.4625"],
    "4": ["0.38", "2.971", "1.485", "New York"],
    "5": ["none of the three", "random orders before"],
    "6": ["91{,}136", "91,136", "182,272", "711", "712"],
    "7": ["1/(L+1)", "equally likely", "uniformly chosen number"],
    "8": ["2.973", "0.386"],
}
for k, values in answers.items():
    for v in values:
        pattern = r"(?<![\d.])" + re.escape(v) + r"(?!\d)"
        hits = [n for n, t in [("body", body), ("programmes", programmes), ("labs", labs), ("saved numbers", " ".join(numbers))] if re.search(pattern, t, re.I)]
        if hits:
            print(k, v, hits)
print("checked")
