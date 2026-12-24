"""SHA-256 of the data files and of the sentences each generated world gives. Run again to check that nothing moved."""
import hashlib
import json

import worlds as W

FILES = ["wordings.txt", "test_wordings.jsonl", "notes.txt", "countries.txt", "pairs.json", "worlds.py", "notes.py", "pairs.py", "giveaways.py", "names_check.py", "shares.py", "check_data.py", "check_test.py"]
SETTINGS = {"1 in 20": dict(companion_rate=0.05), "1 in 10": dict(companion_rate=0.10),
            "1 in 4": dict(companion_rate=0.25), "scattered": dict(scattered=True)}


def world_hash(rows):
    flat = [[r["pair"], W.marked(r), r["said"], r["listed"], r["facts"]] for r in rows]
    return hashlib.sha256(json.dumps(flat).encode()).hexdigest()


if __name__ == "__main__":
    for f in FILES:
        print(hashlib.sha256((W.HERE / f).read_bytes()).hexdigest(), f)
    ws = W.load_wordings()
    for name, kw in SETTINGS.items():
        for part, pairs, first in (("train", 900, 1000), ("dev", 150, 2000)):
            use = [w for w in ws if w["part"] == part]
            every = [world_hash(W.make_world(use, part, pairs, first + k, **kw)) for k in range(10)]
            print(hashlib.sha256("".join(every).encode()).hexdigest(), f"ten {part} worlds, {name}, seeds {first} to {first + 9}")
