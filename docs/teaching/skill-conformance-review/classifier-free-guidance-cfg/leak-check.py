"""Practice leak check for the classifier-free guidance lesson.

Usage (from the repository root):
  python -B leak-check.py <body.txt> <lab-values.txt>
body.txt: rendered lesson text outside the practice section (prose, captions, drawing labels and
descriptions, programme listings and outputs); lab-values.txt: output of lab-values.mjs (every
reachable lab state). Also searches every programme, document and JSON under public/learn-code/cfg/.
Prints each answer or setup phrase found, for judging.
"""
import pathlib
import re
import sys

ANSWERS = {
    "1. One guided prediction": ["0.64", "(1.2", "-0.25", "1.05", "1.125", "-0.35", "1.35", "-0.725", "1.6875", "-1.2875", "1.08", "2.5"],
    "2. Three conventions": ["1.3", "1.35", "6.5", "w=6.5", "guidance_scale=3", "guidance_scale=0.3"],
    "3. Exact guidance on a line": ["0.36", "0.73", "0.4932", "0.6208", "0.1450", "-0.2123", "0.4110", "1.6575", "1.5100", "-1.326", "0.6233"],
    "4. Network evaluations": ["25", "35", "0.4 of", "50, even", "k=1", "whole network evaluation", "possible advantage"],
    "5. Tilt by hand": ["0.36, 0.15", "0.61", "0.590", "0.246", "0.2916", "0.3523", "0.828", "0.106", "star"],
    "6. Text-to-image diagnosis": ["product photos", "never drops", "garish"],
    "7. Limited interval": ["0.971", "0.708", "1.27", "0.466", "1.77", "0.538", "1.23", "599", "199"],
    "8. Negative class": ["0.855", "2.497", "1.718, 3.992", "3.992", "(0.866,1.5)", "(0.866, 1.5)"],
}


def norm(text):
    return text.replace("−", "-").replace(" ", " ")


def main():
    body = norm(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    labs = norm(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
    files = {p.name: norm(p.read_text(encoding="utf-8", errors="ignore"))
             for p in pathlib.Path("public/learn-code/cfg").iterdir() if p.suffix in (".py", ".md", ".json")}
    found = 0
    for task, needles in ANSWERS.items():
        for needle in needles:
            n = norm(needle)
            pattern = re.compile(r"(^|[^0-9.])" + re.escape(n) + r"($|[^0-9])")
            places = []
            for m in pattern.finditer(body):
                i = m.start()
                places.append("body: ..." + body[max(0, i - 40): i + 50].replace("\n", " ") + "...")
            for m in pattern.finditer(labs):
                i = m.start()
                places.append("lab value: " + labs[max(0, i - 30): i + 30].replace("\n", " "))
            places += [f"file {name}" for name, text in files.items() if pattern.search(text)]
            for place in places:
                found += 1
                print(f"{task}: '{needle}' in {place}")
    print(f"{found} occurrence(s) to judge")


sys.stdout.reconfigure(encoding="utf-8")
main()
