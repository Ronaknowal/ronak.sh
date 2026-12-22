"""Practice leak check for the DDIM lesson.

Usage (from the repository root):
  python -B leak-check.py <body.txt> <lab-values.txt>
body.txt: rendered lesson text outside the practice section (prose, captions, drawing labels and
descriptions, programme listings and outputs); lab-values.txt: output of lab-values.mjs.
Also searches every programme, document and JSON under public/learn-code/ddim/. Prints each answer
or setup phrase found, for judging.
"""
import pathlib
import re
import sys

ANSWERS = {
    "1. One jump by hand": ["0.0243", "0.2006", "0.3873", "0.1111", "0.0217", "0.1789", "x_t=0.3", "0.4)", "0.375", "0.625"],
    "2. Weight for a jump": ["1.5", "3.22", "-0.6708", "-0.4913", "0.2414", "0.1625", "0.0375", "0.140625"],
    "3. Visited steps": ["875", "876", "765", "562", "390", "140", "62, 15", "1000/64"],
    "4. One big step": ["0.0202", "0.199", "0.155", "0.216", "tanh", "0.01 from", "0.6"],
    "5. 256 dimensions": ["256", "12.3", "11.3", "80°", "cos40", "0.59"],
    "6. Library run": ["751", "501, 251", "0.0033", "eta=1.0", "four steps"],
    "7. Encode spiral": ["0.2553", "0.0514", "0.0122", "0.0022", "0.712", "0.893", "0.955", "0.975"],
    "8. Quadratic": ["0.0615", "810, 640", "490, 360", "T/100"],
}


def norm(text):
    return text.replace("−", "-").replace(" ", " ")


def main():
    body = norm(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    labs = norm(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
    files = {p.name: norm(p.read_text(encoding="utf-8", errors="ignore"))
             for p in pathlib.Path("public/learn-code/ddim").iterdir() if p.suffix in (".py", ".md", ".json")}
    found = 0
    for task, needles in ANSWERS.items():
        for needle in needles:
            n = norm(needle)
            pattern = re.compile(r"(^|[^0-9.])" + re.escape(n) + r"($|[^0-9])")
            places = []
            for m in pattern.finditer(body):
                i = m.start()
                places.append("body: ..." + body[max(0, i - 40): i + 50].replace("\n", " ") + "...")
            if pattern.search(labs):
                places.append("lab value")
            places += [f"file {name}" for name, text in files.items() if pattern.search(text)]
            for place in places:
                found += 1
                print(f"{task}: '{needle}' in {place}")
    print(f"{found} occurrence(s) to judge")


sys.stdout.reconfigure(encoding="utf-8")
main()
