"""Practice leak check for inference-system-architecture-end-to-end.

Input: a JSON dump with the rendered body text (practice section removed), the text
of every reachable lab state (every slider step x every choice) and, read from disk,
every shipped program and output file. Each practice's answers and distinctive setup
values must not appear in any of them.

Usage: python -B leak-check.py <dump.json>
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
BUNDLE = ROOT / "public" / "learn-code" / "inference-architecture"

PRACTICE = {
    "1 time a document request": ["1,022", "8,497", "967 ms", "912 ms", "55 ms", "6,000 tokens per second", "7,475"],
    "2 occupancy": ["8.10", "18.24", "2.024", "15 + 0.4", "6.8 / 0.84", "13.3 requests", "3.62", "48 slots"],
    "3 redundancy": ["0.998101", "0.978139", "191.5", "0.997702", "20.1 hours", "0.998093", "16.7 hours", "16.6 hours", "0.9996 ", "0.98 of the time"],
    "4 layered retries": ["16 attempts", "2 × 2 × 2 × 2", "worker client"],
    "5 breaker": ["mulberry32(11)", "0.051", "0.106", "0.243", "0.059", "0.170", "0.215", "0.008", "fail fast", "TRIP"],
    "6 summary service": ["contract-summary", "45 seconds"],
    "7 architecture": ["discharge", "15,700", "hospital"],
    "8 shared prompt": ["318.00", "48.01", "269.99", "40,000 requests", "2,500-token", "30.00", "2,650", "3.75"],
    "9 relay buffer": ["2.67 seconds", "80 / 30", "20 chunks per second", "50 chunks per second", "80 chunks"],
}


def norm(text):
    return re.sub(r"\s+", " ", text.replace(" ", " ").replace(" ", " "))


def main():
    dump = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    sources = {"body": norm(dump["body"])}
    for i, text in enumerate(dump["labs"]):
        sources[f"lab state {i}"] = norm(text)
    for path in sorted(BUNDLE.iterdir()):
        if path.is_file():
            sources[path.name] = norm(path.read_text(encoding="utf-8"))
    practice = norm(dump["practice"])
    leaks = 0
    for task, needles in PRACTICE.items():
        for needle in needles:
            if needle.strip() not in practice:
                print(f"[check] '{needle}' from task {task} is not in the practice text")
            pattern = re.compile(r"(?<![\w.,])" + re.escape(needle) + r"(?![\w]|[.,]\d)")
            for name, text in sources.items():
                if pattern.search(text):
                    leaks += 1
                    print(f"LEAK task {task}: '{needle}' in {name}")
                    break
    print(f"{sum(len(v) for v in PRACTICE.values())} needles, {len(sources)} sources, {leaks} leaks")


if __name__ == "__main__":
    main()
