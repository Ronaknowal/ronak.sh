"""Do written signs explain the lead of GPT-2 in equal_words.py? Added after the scores were known.

Reads the saved answers and, for the signs only, the news text from the local Hugging Face cache. No model is run.
Run: python written_signs.py
"""
import csv
from collections import Counter
from pathlib import Path

import equal_words as test

SIGNS = ".,;:!?\"()"
NAMES = ("pair counts, both neighbours", "GPT-2, 0 words after", "GPT-2, 1 words after")


def main():
    text = test.read()
    with open(Path(__file__).with_name("equal_words.csv"), encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f))
    often = Counter(r["written"] for r in rows)
    print(f"{len(rows)} places")

    def signed(row, step):
        words, i = text[row["file"]][int(row["row"])], int(row["word_number"]) + step
        return i < len(words) and words[i] != words[i].strip(SIGNS)

    print(f"{sum(signed(r, 0) for r in rows)} have a sign on the hidden word itself")
    rows = [r for r in rows if often[r["written"]] >= test.LEAST]
    own = [r for r in rows if not signed(r, 0)]
    print("\nright, in percent, mean over the 23 spellings of the test\n" + " " * 38 + "places" + "".join(f"{n:>31}" for n in NAMES))
    for name, kept in (("all", rows), ("no sign on the word", own), ("nor on the next word", [r for r in own if not signed(r, 1)])):
        shares = []
        for column in NAMES:
            by = {}
            for r in kept:
                by.setdefault(r["written"], []).append(int(r[column]))
            shares.append(100 * sum(sum(v) / len(v) for v in by.values()) / len(by))
        print(f"{name:38}{len(kept):6}" + "".join(f"{s:31.1f}" for s in shares))


if __name__ == "__main__":
    main()
