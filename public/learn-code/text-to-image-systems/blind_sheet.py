"""Make a blind judging sheet from a list of prompts.

python blind_sheet.py prompts.txt 14

Writes sheet.csv for the judge and key.csv for later. The second argument is the seed.
"""
import csv
import hashlib
import random
import sys


def main():
    if len(sys.argv) != 3 or not sys.argv[2].isdecimal():
        sys.exit("Use: python blind_sheet.py prompts.txt 14")
    try:
        with open(sys.argv[1], encoding="utf8") as file:
            prompts = [line.strip() for line in file if line.strip()]
    except (OSError, UnicodeDecodeError) as error:
        sys.exit(f"Cannot read the prompts: {type(error).__name__}")
    if len(prompts) < 2 or len(set(prompts)) != len(prompts):
        sys.exit("Give at least two prompts, each only once.")
    rng = random.Random(int(sys.argv[2]))
    order = list(range(len(prompts)))
    rng.shuffle(order)
    sides = (["A", "B"] * len(prompts))[:len(prompts)]  # each system on the left about half the time
    rng.shuffle(sides)
    with open("sheet.csv", "w", encoding="utf8", newline="") as sheet, \
            open("key.csv", "w", encoding="utf8", newline="") as key:
        to_judge, to_keep = csv.writer(sheet), csv.writer(key)
        to_judge.writerow(["row", "prompt", "left words right", "right words right", "better"])
        to_keep.writerow(["row", "left", "right"])
        for row, i in enumerate(order, 1):
            to_judge.writerow([row, prompts[i], "", "", ""])
            to_keep.writerow([row, sides[row - 1], "B" if sides[row - 1] == "A" else "A"])
    digest = hashlib.sha256("\n".join(prompts).encode()).hexdigest()[:12]
    print(f"{len(prompts)} prompts, fingerprint {digest}")
    print(f"system A stands on the left in {sides.count('A')} rows")
    print("sheet.csv goes to the judge, key.csv stays closed until the sheet is full")


if __name__ == "__main__":
    main()
