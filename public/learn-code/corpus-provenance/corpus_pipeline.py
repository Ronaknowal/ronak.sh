"""Turn raw records into versioned training shards and keep the lineage of every record.

Stages: policy gate -> normalise -> redact contact details -> exact deduplication
-> chunk -> shard. Every stage writes what it did to lineage.jsonl, and the
manifest names the policy, the code and the hash of every shard.

    python corpus_pipeline.py                      # keep the earliest copy of duplicates
    python corpus_pipeline.py --keep latest --out build/v1-keep-latest
"""
import argparse
import json
import re
import unicodedata
from pathlib import Path

from provenance_common import HERE, read_jsonl, sha256, write_json, write_jsonl

TRANSFORMS = ["policy-gate-v1", "normalise-nfc-v1", "redact-contact-v1", "dedup-exact-v1", "chunk-words-v1", "shard-hash-v1"]
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE = re.compile(r"\b\d{3}-\d{4}\b")
NAMED_IN_FILE = {"BSD 3-Clause License": "BSD-3-Clause", "The MIT License (MIT)": "MIT"}


def terms_label(terms):
    """Name the terms from the source's own declaration, without interpreting them."""
    if terms.get("kind"):
        return terms["kind"]
    if terms.get("License-Expression") or terms.get("License"):
        return terms.get("License-Expression") or terms["License"]
    return NAMED_IN_FILE.get(terms.get("licence_file_first_line"), "family only")


def decide(label, policy):
    if label in policy["include_terms"]:
        return "include"
    if label in policy["review_terms"] or label == "family only":
        return "review"
    return "exclude"


def redact(text):
    found = len(EMAIL.findall(text)) + len(PHONE.findall(text))
    return PHONE.sub("<PHONE>", EMAIL.sub("<EMAIL>", text)), found


def chunks(text, size):
    words = text.split()
    return [" ".join(words[i:i + size]) for i in range(0, len(words), size)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--keep", choices=["earliest", "latest"], default=None)
    ap.add_argument("--out", type=Path, default=Path("build/v1"))
    args = ap.parse_args()
    policy = json.loads(HERE.joinpath("policy.json").read_text(encoding="utf-8"))
    keep = args.keep or policy["dedup_keep_rule"]
    sources = {s["source_id"]: s for s in json.loads(HERE.joinpath("source-inventory.json").read_text(encoding="utf-8"))}
    raw = read_jsonl(HERE / "raw-records.jsonl")
    out = HERE / args.out
    (out / "shards").mkdir(parents=True, exist_ok=True)

    # 1. Policy gate: one decision per source, copied onto each record's lineage.
    decisions = {}
    for sid, src in sources.items():
        label = terms_label(src["terms"])
        decisions[sid] = {"terms": label, "decision": decide(label, policy),
                          "keep_notice": label in policy["keep_notices_for"]}
    lineage = {r["record_id"]: {"record_id": r["record_id"], "source_id": r["source_id"], "raw_sha256": r["text_sha256"],
                                "policy": decisions[r["source_id"]]["decision"]} for r in raw}
    passed = [r for r in raw if decisions[r["source_id"]]["decision"] == "include"]

    # 2-3. Normalise and redact; each changed text gets a new hash.
    texts = {}
    for r in passed:
        text = " ".join(unicodedata.normalize("NFC", r["text"]).split())
        text, found = redact(text)
        texts[r["record_id"]] = text
        lineage[r["record_id"]].update(redactions=found, text_sha256=sha256(text))

    # 4. Exact deduplication on the processed text; every dropped copy names its survivor.
    order = sorted(passed, key=lambda r: (r.get("posted", r["captured"]), r["order"]), reverse=(keep == "latest"))
    survivor = {}
    for r in order:
        key = sha256(texts[r["record_id"]])
        if key in survivor:
            lineage[r["record_id"]]["dedup"] = f"dropped, copy of {survivor[key]}"
        else:
            survivor[key] = r["record_id"]
            lineage[r["record_id"]]["dedup"] = "kept"
    kept = [r for r in passed if lineage[r["record_id"]]["dedup"] == "kept"]

    # 5-6. Chunk the survivors and assign each record to a shard by the hash of its ID.
    shards = [[] for _ in range(policy["shards"])]
    for r in kept:
        shard = int(sha256(r["record_id"]), 16) % policy["shards"]
        ids = []
        for k, piece in enumerate(chunks(texts[r["record_id"]], policy["chunk_words"])):
            ids.append(f"{r['record_id']}#{k}")
            shards[shard].append({"chunk_id": ids[-1], "record_id": r["record_id"], "source_id": r["source_id"], "text": piece})
        lineage[r["record_id"]].update(chunks=ids, shard=shard)

    shard_rows = []
    for i, rows in enumerate(shards):
        path = out / "shards" / f"shard-{i}.jsonl"
        write_jsonl(path, rows)
        shard_rows.append({"file": f"shards/shard-{i}.jsonl", "sha256": sha256(path.read_bytes()), "chunks": len(rows),
                           "records": sorted({c["record_id"] for c in rows}), "sources": sorted({c["source_id"] for c in rows})})
    write_jsonl(out / "lineage.jsonl", lineage.values())
    manifest = {
        "corpus": "lantern-mini-corpus", "version": 1, "parent": None, "dedup_keep_rule": keep,
        "policy": {"file": "policy.json", "sha256": sha256(HERE.joinpath("policy.json").read_bytes())},
        "code": {"file": "corpus_pipeline.py", "sha256": sha256(Path(__file__).read_bytes())},
        "inputs": {"raw-records.jsonl": sha256(HERE.joinpath("raw-records.jsonl").read_bytes())},
        "transforms": TRANSFORMS,
        "sources": decisions,
        "shards": shard_rows,
        "lineage": {"file": "lineage.jsonl", "sha256": sha256((out / "lineage.jsonl").read_bytes())},
    }
    write_json(out / "manifest.json", manifest)

    print(f"keep rule: {keep}")
    for sid, d in decisions.items():
        n = sum(r["source_id"] == sid for r in raw)
        print(f"  {sid:<16} terms {d['terms']:<27} -> {d['decision']:<7} ({n} records)")
    print(f"policy gate: {len(raw)} raw -> {len(passed)} records")
    print(f"redaction: {sum(l.get('redactions', 0) for l in lineage.values())} contact details replaced")
    for l in lineage.values():
        if l.get("dedup", "kept") != "kept":
            print(f"dedup: {l['record_id']} {l['dedup']}")
    for s in shard_rows:
        print(f"{s['file']}: {s['chunks']} chunks from {len(s['records'])} records, sha256 {s['sha256'][:12]}")
    print(f"manifest: {args.out.as_posix()}/manifest.json")


if __name__ == "__main__":
    main()
