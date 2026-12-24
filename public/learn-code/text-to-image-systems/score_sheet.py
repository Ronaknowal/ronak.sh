"""Score a blind test of two systems, one row per prompt.

python score_sheet.py votes.csv

Columns: prompt, a_words, b_words (yes, no or refused), better (A, B or tie).
votes.csv holds invented votes. The program cannot notice a judge who guessed the system.
"""
import csv
import sys
from math import comb, sqrt

COLUMNS = ["prompt", "a_words", "b_words", "better"]


def wilson(k, n, z=1.96):
    """95% interval for a share of k out of n."""
    if n < 1 or not 0 <= k <= n:
        raise ValueError("need 0 <= k <= n and n >= 1")
    p, a = k / n, 1 + z * z / n
    centre = (p + z * z / (2 * n)) / a
    margin = z / a * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return max(0.0, centre - margin), min(1.0, centre + margin)


def sign_test(k, n):
    """Two-sided chance of a split at least this uneven from n fair coin flips."""
    if n == 0:
        return 1.0
    tail = sum(comb(n, i) for i in range(min(k, n - k) + 1)) / 2 ** n
    return min(1.0, 2 * tail)


def read(path):
    """Read and check the sheet; stop with a message if anything is wrong."""
    try:
        with open(path, encoding="utf8", newline="") as file:
            table = [row for row in csv.reader(file) if row]
    except (OSError, UnicodeDecodeError, csv.Error) as error:
        sys.exit(f"Cannot read the sheet: {type(error).__name__}")
    if not table or table[0] != COLUMNS:
        sys.exit("The first line must be: " + ",".join(COLUMNS))
    rows, seen = [], set()
    for number, cells in enumerate(table[1:], 2):
        if len(cells) != 4:
            sys.exit(f"line {number}: expected 4 cells, found {len(cells)}")
        prompt, a, b, better = (cell.strip() for cell in cells)
        if not prompt or prompt in seen:
            sys.exit(f"line {number}: the prompt is empty or already used")
        if a not in ("yes", "no", "refused") or b not in ("yes", "no", "refused"):
            sys.exit(f"line {number}: words must be yes, no or refused")
        if better not in ("A", "B", "tie"):
            sys.exit(f"line {number}: better must be A, B or tie")
        missing = (a == "refused", b == "refused")
        forced = {(True, False): "B", (False, True): "A", (True, True): "tie"}.get(missing)
        if forced and better != forced:
            sys.exit(f"line {number}: with a missing picture, better must be {forced}")
        seen.add(prompt)
        rows.append((a, b, better))
    if not rows:
        sys.exit("The sheet has no votes.")
    return rows


def main():
    if len(sys.argv) != 2:
        sys.exit("Use: python score_sheet.py votes.csv")
    rows = read(sys.argv[1])
    n = len(rows)
    print(f"{n} prompts, one picture from each system for each prompt")

    print("\ndeciding outcome: exact words right (a refusal counts as wrong)")
    for name, i in (("A", 0), ("B", 1)):
        right = sum(row[i] == "yes" for row in rows)
        low, high = wilson(right, n)
        print(f"  {name}: {right} of {n} = {right / n:.1%}, interval {low:.1%} to {high:.1%}, "
              f"refused {sum(row[i] == 'refused' for row in rows)}")
    only_a = sum(row[0] == "yes" != row[1] for row in rows)
    only_b = sum(row[1] == "yes" != row[0] for row in rows)
    print(f"  only A right {only_a}, only B right {only_b}, "
          f"sign test {sign_test(only_a, only_a + only_b):.3f}")

    print("\nsecond outcome: which picture is better")
    a, b = (sum(row[2] == name for row in rows) for name in "AB")
    print(f"  A {a}, B {b}, ties {n - a - b}")
    if a + b:
        low, high = wilson(a, a + b)
        print(f"  A among decided prompts: {a} of {a + b} = {a / (a + b):.1%}, "
              f"interval {low:.1%} to {high:.1%}")
        print("  " + ("no preference found" if low <= 0.5 <= high else "a preference was found"))


if __name__ == "__main__":
    main()
