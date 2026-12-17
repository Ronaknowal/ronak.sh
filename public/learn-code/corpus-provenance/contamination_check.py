"""Check benchmark items against the training corpus with word n-gram overlap.

An item is flagged ("dirty") when an n-gram of its question or of its answer
occurs in the training text. Words are lower-cased with punctuation removed.
The check runs twice: against training chunks (what the model reads) and against
whole kept records (before chunking). A flag is evidence to read, not a verdict,
so every flag prints the text that matched.

    python contamination_check.py --build build/v1
"""
import argparse
from collections import defaultdict
from pathlib import Path

from provenance_common import HERE, ngrams, read_jsonl


def flags(item, units, n):
    found = []
    for field in ("question", "answer"):
        grams = ngrams(item[field], n)
        found += [(field, uid, sorted(grams & ngrams(text, n))[0]) for uid, text in units if grams & ngrams(text, n)]
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--build", type=Path, default=Path("build/v1"))
    args = ap.parse_args()
    build = HERE / args.build
    chunks = [c for path in sorted((build / "shards").glob("shard-*.jsonl")) for c in read_jsonl(path)]
    records = defaultdict(list)
    for c in chunks:
        records[c["record_id"]].append(c["text"])
    units = {"chunks": [(c["chunk_id"], c["text"]) for c in chunks],
             "records": [(rid, " ".join(parts)) for rid, parts in records.items()]}
    items = read_jsonl(HERE / "created" / "benchmark.jsonl")
    print(f"{len(items)} benchmark items; {len(chunks)} chunks from {len(records)} kept records")

    for n in (13, 8, 5, 3):
        print(f"\nn = {n}")
        for level, unit_list in units.items():
            dirty = []
            for item in items:
                hits = flags(item, unit_list, n)
                if hits:
                    field, uid, gram = hits[0]
                    others = len({h[1] for h in hits}) - 1
                    dirty.append(f'{item["item_id"]} {field} in {uid}' + (f" (+{others} more)" if others else "") + f' "{gram}"')
            print(f"  {level:<7} dirty {len(dirty)} of {len(items)}")
            for line in dirty:
                print(f"    {line}")


if __name__ == "__main__":
    main()
