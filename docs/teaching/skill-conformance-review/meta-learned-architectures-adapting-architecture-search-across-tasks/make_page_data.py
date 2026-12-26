"""python -I -B make_page_data.py [<target>] : the page's data file, made from public/learn-code/arch-meta/results.json.

Full digits are kept; the page rounds once. World-by-world differences are kept only where a drawing shows dots.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "../../../.."))
DOTS = "record's order minus random order of shapes at 8"


def build():
    source = json.load(open(os.path.join(ROOT, "public/learn-code/arch-meta/results.json"), encoding="utf-8"))
    for name, block in source["conditions"].items():
        block.pop("arms_median_over_tasks")
        for label, d in block["differences"].items():
            if not (label == DOTS and "record of" in name):
                d.pop("per_world")
    for d in source["soft start"]["differences"].values():
        d.pop("per_world")
    return "// Made by make_page_data.py from public/learn-code/arch-meta/results.json. Do not edit by hand.\nexport default " + json.dumps(source, separators=(",", ":")) + ";\n"


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "src/learn/data/arch-meta-results.js")
    with open(target, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(build())
    print("written", os.path.basename(target))
