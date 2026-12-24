"""Check the dated facts behind the comparison table.

python check_facts.py                       check facts.json against today's date
python check_facts.py 2027-04-01            check it as if today were that date
python check_facts.py 2027-04-01 mine.json  check another file
"""
import json
import sys
from datetime import date
from urllib.parse import urlsplit

LABELS = {"maker says", "outsider reports", "not stated in the pages we read", "not confirmed by us"}
NEEDED = ("system", "answer", "evidence", "source", "url", "read")
MAX_AGE = 90  # days


def problems(row, today):
    """Everything that is wrong with one row, as a list of short sentences."""
    if not isinstance(row, dict):
        return ["not a row of named fields"]
    bad = [f"{name} is missing" for name in NEEDED
           if not isinstance(row.get(name), str) or not row[name].strip()]
    if type(row.get("question")) is not int or not 1 <= row["question"] <= 8:
        bad.append("question must be a whole number from 1 to 8")
    if bad:
        return bad
    if row["evidence"] not in LABELS:
        bad.append(f"unknown evidence label {row['evidence'][:40]!r}")
    also = row.get("also", [])  # further sources, each with a name and an address
    if not isinstance(also, list) or not all(
            isinstance(s, dict) and all(isinstance(s.get(n), str) and s[n].strip() for n in ("source", "url"))
            for s in also):
        return bad + ["also must list further sources, each with source and url"]
    for url in [row["url"], *(s["url"] for s in also)]:
        try:
            parts = urlsplit(url)
            if parts.scheme != "https" or not parts.hostname:
                bad.append("url must be an https address")
        except ValueError:
            bad.append("url cannot be read")
    try:
        if date.fromisoformat(row["read"]) > today:
            bad.append("read date lies in the future")
    except ValueError:
        bad.append("read date must look like 2026-12-23")
    return bad


def check(data, today):
    """Return (good rows, messages). A row with any problem is refused."""
    rows = data.get("facts") if isinstance(data, dict) else None
    if not isinstance(rows, list) or not rows:
        return [], ["the file holds no list of facts"]
    good, messages, seen = [], [], set()
    for number, row in enumerate(rows, 1):
        bad = problems(row, today)
        if not bad and (row["system"], row["question"]) in seen:
            bad = ["this system already answers this question"]
        if bad:
            messages.append(f"row {number} refused: {'; '.join(bad)}")
        else:
            seen.add((row["system"], row["question"]))
            good.append(row)
    for system in dict.fromkeys(row["system"] for row in good):
        gaps = [q for q in range(1, 9) if (system, q) not in seen]
        if gaps:
            messages.append(f"{system}: no answer to question {', '.join(map(str, gaps))}")
    return good, messages


def main():
    try:
        today = date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else date.today()
    except ValueError:
        sys.exit("The date must look like 2027-04-01.")
    path = sys.argv[2] if len(sys.argv) > 2 else "facts.json"
    try:
        with open(path, encoding="utf8") as file:
            data = json.load(file)
    except (OSError, ValueError, RecursionError) as error:
        sys.exit(f"Cannot read {path}: {type(error).__name__}")
    good, messages = check(data, today)
    print(f"{len(good)} facts about {len({r['system'] for r in good})} systems, checked for {today}")
    for label in sorted(LABELS):
        print(f"  {sum(r['evidence'] == label for r in good):3d}  {label}")
    for message in messages:
        print("problem:", message)
    old = [r for r in good if (today - date.fromisoformat(r["read"])).days > MAX_AGE]
    print(f"{len(old)} facts were read more than {MAX_AGE} days ago")
    if messages or old:
        sys.exit(1)


if __name__ == "__main__":
    main()
