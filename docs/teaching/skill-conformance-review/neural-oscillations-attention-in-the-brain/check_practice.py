"""Practice leak check: searches the page body (everything before the Practice section), drawing labels,
every reachable lab state, and the shown programs' outputs for each practice answer.

    python -B check_practice.py <page text> <labels text> <lab states file> [more lab states files]
Exits 1 if an answer is found. Writes nothing."""
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "oscillations"))
page = open(sys.argv[1], encoding="utf-8").read()
cut = page.find("\nPractice\n")
body = page[:cut] if cut > 0 else page
sources = {"page body": body}
for f in sys.argv[2:]:
    sources[os.path.basename(f)] = open(f, encoding="utf-8").read()
for f in ("one_rhythm.stdout.txt", "pulse_test.stdout.txt", "test_ratemodel_copy.stdout.txt"):  # the practice 4 solution output is inside its own solution
    sources[f] = open(os.path.join(CODE, f), encoding="utf-8").read()
answers = {
    "2 cycles kept": ["≈ 0.67", "0.67 cycles", ".67 cycles", "2.25", "0.11 of", "≈ 0.11"],
    "3 PLV without locking": ["0.140", ".140", "0.044", ".044"],
    "4 two nulls in code": ["126 of 200", "17 of 200", "63.0 % of the 200", "63.0% of the 200", "surrogate called 8.5", "(63.0%)", "(8.5%)"],
    "1 two lock-ins": ["lag of 3 ms", "lags X by 3 ms", "PLV .7 ", "PLV .7,", "value of .7"],
    "6 the swings": ["hold it still", "stop pushing"],
}
found = [(k, a, s) for k, v in answers.items() for a in v for s, text in sources.items() if a in text]
for k, a, s in found:
    print(f"LEAK? practice {k}: “{a}” in {s}")
print(f"{len(found)} possible leaks in {len(sources)} sources")
sys.exit(1 if found else 0)
