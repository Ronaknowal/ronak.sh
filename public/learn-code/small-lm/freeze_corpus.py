"""Freeze the corpus and its three splits before any model sees them.

Reads source/literary-domains.json (288 paragraphs from three public-domain books,
already split by paragraph position) and writes corpus/train.jsonl, tune.jsonl,
test.jsonl and corpus/manifest.json. The manifest records the hash of every file,
the split rule and two overlap checks, so a later run can prove it read the same text.

Run: python freeze_corpus.py
"""
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source" / "literary-domains.json"
OUT = HERE / "corpus"
SHARED = 32          # a test paragraph "shares" text if any 32-byte run also occurs in training


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def main():
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    splits = {"train": [], "tune": [], "test": []}
    for book in source["domains"]:
        for paragraph in book["paragraphs"]:            # book order, then paragraph order
            splits[paragraph["split"]].append({"id": paragraph["id"], "book": book["id"], "text": paragraph["text"]})

    train_bytes = "\n".join(r["text"] for r in splits["train"]).encode("utf-8")
    train_runs = {train_bytes[i:i + SHARED] for i in range(len(train_bytes) - SHARED + 1)}
    train_texts = {r["text"] for r in splits["train"]}

    OUT.mkdir(exist_ok=True)
    manifest = {
        "source": {"file": "source/literary-domains.json", "sha256": sha256(SOURCE.read_bytes()),
                   "books": [{"id": b["id"], "title": b["title"], "author": b["author"],
                              "catalogue_url": b["catalogue_url"], "ebook_sha256": b["source_sha256"]}
                             for b in source["domains"]],
                   "terms": source["license"]},
        "split_rule": "Per book, paragraphs 0-71 train, 72-83 tune, 84-95 test, as declared in the source file. "
                      "Tune selects settings and checkpoints; test is scored once at the end.",
        "tokenizer": "UTF-8 bytes 0-255 plus EOS = 256; stream = EOS, paragraph, EOS, paragraph, ..., EOS",
        "splits": {},
    }
    for name, records in splits.items():
        data = "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in records).encode("utf-8")
        (OUT / f"{name}.jsonl").write_bytes(data)
        texts = [r["text"].encode("utf-8") for r in records]
        entry = {"file": f"corpus/{name}.jsonl", "sha256": sha256(data), "paragraphs": len(records),
                 "text_bytes": sum(len(t) for t in texts), "targets": sum(len(t) + 1 for t in texts)}
        if name != "train":
            entry["exact_duplicates_of_train"] = sum(r["text"] in train_texts for r in records)
            entry[f"paragraphs_sharing_a_{SHARED}_byte_run_with_train"] = sum(
                any(t[i:i + SHARED] in train_runs for i in range(len(t) - SHARED + 1)) for t in texts)
        manifest["splits"][name] = entry
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"source sha256 {manifest['source']['sha256'][:16]}...  books: "
          + ", ".join(b["id"] for b in manifest["source"]["books"]))
    print(f"{'split':6} {'paragraphs':>10} {'text bytes':>10} {'targets':>8}  exact dup  shares {SHARED}-byte run  sha256")
    for name, e in manifest["splits"].items():
        dup = e.get("exact_duplicates_of_train", "-")
        run = e.get(f"paragraphs_sharing_a_{SHARED}_byte_run_with_train", "-")
        print(f"{name:6} {e['paragraphs']:>10} {e['text_bytes']:>10} {e['targets']:>8}  {dup!s:>9}  {run!s:>20}  {e['sha256'][:16]}...")
    print(f"manifest sha256 {sha256((OUT / 'manifest.json').read_bytes())[:16]}...")


if __name__ == "__main__":
    main()
