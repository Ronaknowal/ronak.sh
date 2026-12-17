"""Apply one removal request to a built corpus, write the next version and verify it.

The request names an author, a source or a benchmark item. The procedure:
  1. find matching records by identifier, from the raw records;
  2. follow deduplication lineage to any surviving copy of those records;
  3. scan every training chunk for 8-word n-grams of the removed text (quotes, reposts);
  4. drop the affected chunks and rebuild only the shards that held them;
  5. write manifest version 2 with its parent's hash and a removal log entry;
  6. verify: no matched ID, no matched 8-gram, untouched shards byte-identical.

    python remove_and_verify.py --request RR-01 --build build/v1 --out build/v2
"""
import argparse
import json
from pathlib import Path

from provenance_common import HERE, ngrams, read_jsonl, sha256, write_json, write_jsonl

N = 8


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--request", default="RR-01")
    ap.add_argument("--build", type=Path, default=Path("build/v1"))
    ap.add_argument("--out", type=Path, default=Path("build/v2"))
    args = ap.parse_args()
    build, out = HERE / args.build, HERE / args.out
    request = next(r for r in json.loads((HERE / "removal-requests.json").read_text(encoding="utf-8")) if r["request_id"] == args.request)
    manifest = json.loads((build / "manifest.json").read_text(encoding="utf-8"))
    lineage = {l["record_id"]: l for l in read_jsonl(build / "lineage.jsonl")}
    raw = {r["record_id"]: r for r in read_jsonl(HERE / "raw-records.jsonl")}
    shards = {s["file"]: read_jsonl(build / s["file"]) for s in manifest["shards"]}
    print(f"{request['request_id']}: remove {request['scope']} = {request['value']} (from {manifest['dedup_keep_rule']}-copy build)")

    # 1. Identifiers.
    if request["scope"] == "benchmark":
        item = next(i for i in read_jsonl(HERE / "created" / "benchmark.jsonl") if i["item_id"] == request["value"])
        removed_texts, matched = [item["question"], item["answer"]], []
    else:
        key = "author" if request["scope"] == "author" else "source_id"
        matched = sorted(rid for rid, r in raw.items() if r.get(key) == request["value"])
        removed_texts = [raw[rid]["text"] for rid in matched]
    in_shards = [rid for rid in matched if "shard" in lineage[rid]]
    print(f"1. by identifier: {', '.join(matched) or 'none'}; in shards: {', '.join(in_shards) or 'none'}")

    # 2. Deduplication lineage: a matched record may have been dropped in favour of a copy.
    survivors = sorted({lineage[rid]["dedup"].split()[-1] for rid in matched
                        if lineage[rid].get("dedup", "kept").startswith("dropped")})
    print(f"2. dedup lineage: surviving copies {', '.join(survivors) or 'none'}")

    # 3. Content scan of every training chunk.
    target = set().union(*(ngrams(t, N) for t in removed_texts))
    by_id = {c["chunk_id"]: c for rows in shards.values() for c in rows if c["record_id"] in set(in_shards) | set(survivors)}
    content = {c["chunk_id"]: c for rows in shards.values() for c in rows if ngrams(c["text"], N) & target}
    extra = sorted(set(content) - set(by_id))
    print(f"3. content scan ({N}-grams): {plural(len(content), 'chunk')} matched; not found by identifier: {', '.join(extra) or 'none'}")

    # 4. Drop affected chunks; rebuild only shards that change.
    drop = set(by_id) | set(content)
    (out / "shards").mkdir(parents=True, exist_ok=True)
    new_shards = []
    for entry in manifest["shards"]:
        rows = [c for c in shards[entry["file"]] if c["chunk_id"] not in drop]
        write_jsonl(out / entry["file"], rows)
        digest = sha256((out / entry["file"]).read_bytes())
        new_shards.append({**entry, "sha256": digest, "chunks": len(rows),
                           "records": sorted({c["record_id"] for c in rows}), "sources": sorted({c["source_id"] for c in rows})})
        state = "unchanged" if digest == entry["sha256"] else f"rebuilt, {plural(entry['chunks'] - len(rows), 'chunk')} dropped"
        print(f"4. {entry['file']}: {state}")

    # 5. Next version, linked to its parent.
    for rid in set(matched) | {c["record_id"] for c in shards_rows(shards) if c["chunk_id"] in drop}:
        lineage[rid].setdefault("removals", []).append(request["request_id"])
    write_jsonl(out / "lineage.jsonl", lineage.values())
    log = {**request, "dropped_chunks": sorted(drop), "found_by_identifier": sorted(by_id), "found_by_content_only": extra}
    v2 = {**manifest, "version": manifest["version"] + 1, "parent": sha256((build / "manifest.json").read_bytes()),
          "shards": new_shards, "lineage": {"file": "lineage.jsonl", "sha256": sha256((out / "lineage.jsonl").read_bytes())},
          "removal_log": manifest.get("removal_log", []) + [log]}
    write_json(out / "manifest.json", v2)
    print(f"5. manifest version {v2['version']}, parent {v2['parent'][:12]}, removal log entries {len(v2['removal_log'])}")

    # 6. Verify the new version against the request.
    left = [c for s in new_shards for c in read_jsonl(out / s["file"])]
    id_ok = not any(c["record_id"] in matched for c in left)
    gram_ok = not any(ngrams(c["text"], N) & target for c in left)
    same = [s["file"] for s, old in zip(new_shards, manifest["shards"]) if s["sha256"] == old["sha256"]]
    print(f"6. verify: matched IDs absent {id_ok}; matched {N}-grams absent {gram_ok}; byte-identical shards {', '.join(same) or 'none'}")
    print(f"   {len(left)} chunks remain")


def plural(k, word):
    return f"{k} {word}{'' if k == 1 else 's'}"


def shards_rows(shards):
    return [c for rows in shards.values() for c in rows]


if __name__ == "__main__":
    main()
