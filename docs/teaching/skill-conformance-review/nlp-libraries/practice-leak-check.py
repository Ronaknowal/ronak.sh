"""Practice-leak check for the NLP Libraries lesson.

Usage: python -B practice-leak-check.py <capture-dir>
<capture-dir> holds text-*.txt (rendered lesson text without the practice section,
including programme outputs and drawing descriptions) and states-*.txt (the
investigation's text, drawing description and drawing labels in every swept state),
written by the browser sweep. Every practice setup and answer phrase below must be
absent from all of them.
"""
import pathlib
import sys

PHRASES = [
    # Practice 1: units other than code points
    "Málaga", "Zoë", "Iñaki", "🌍", "[24,30)", "[29,36)", "[25,31)", "29, 36", "25, 31", "byte interval",
    # Practice 2: a type error
    "[14,22,PERSON]", "New York/PERSON", "1/3", "2/3", "0.4", "0.8", "0.333",
    # Practice 3: a split word in a padded row
    "Saskatoon", "Sas", "Sa,", "##ska", "##ka", "##toon", "station", "[PAD]",
    "[1, 1, 1, 1, 1, 1, 0]", "−100, 1, 2, 2, 0", "-100, 1, 2, 2, 0", "1, 2, 2, 0",
]


def main():
    folder = pathlib.Path(sys.argv[1])
    files = sorted(folder.glob("text-*.txt")) + sorted(folder.glob("states-*.txt"))
    if not files:
        sys.exit("no capture files")
    hits = []
    for path in files:
        text = path.read_text(encoding="utf-8")
        for phrase in PHRASES:
            if phrase in text:
                index = text.index(phrase)
                hits.append(f"{path.name}: {phrase!r} … {text[max(0, index - 50):index + 50]!r}")
    print(f"files {len(files)}; phrases {len(PHRASES)}; hits {len(hits)}")
    for hit in hits:
        print(" ", hit)


if __name__ == "__main__":
    main()
