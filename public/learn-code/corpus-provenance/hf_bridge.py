"""The same corpus through Hugging Face `datasets` and a dataset card.

Loads the version-1 shards with `datasets`, applies the RR-01 removal log as a
filter, and compares the library's fingerprints with our version-2 manifest. Then writes
build/v2/README.md, a dataset card whose YAML header comes from the manifest. Runs offline.

    HF_DATASETS_OFFLINE=1 python hf_bridge.py
"""
import json
from collections import Counter

import datasets
from datasets import load_dataset
from huggingface_hub import DatasetCard, DatasetCardData

from provenance_common import HERE

CARD_LICENCE = {"Apache-2.0": "apache-2.0", "MIT": "mit", "BSD-3-Clause": "bsd-3-clause"}


def main():
    v1 = HERE / "build" / "v1"
    manifest = json.loads((v1 / "manifest.json").read_text(encoding="utf-8"))
    files = sorted(str(p) for p in (v1 / "shards").glob("shard-*.jsonl"))
    ds = load_dataset("json", data_files=files, split="train")
    print(f"datasets {datasets.__version__}: {ds.num_rows} chunks, columns {ds.column_names}")
    print(f"fingerprint after loading: {ds._fingerprint}")

    v2 = json.loads((HERE / "build" / "v2" / "manifest.json").read_text(encoding="utf-8"))
    dropped = tuple(v2["removal_log"][-1]["dropped_chunks"])

    def keep_row(row, dropped=dropped):
        return row["chunk_id"] not in dropped

    kept = ds.filter(keep_row)
    again = ds.filter(keep_row)
    print(f"after filtering the {len(dropped)} chunks named in the removal log: {kept.num_rows} chunks, fingerprint {kept._fingerprint}")
    print(f"same filter run again gives the same fingerprint: {again._fingerprint == kept._fingerprint}")
    print(f"our version-2 manifest counts {sum(s['chunks'] for s in v2['shards'])} chunks")
    print("chunks per source:", dict(sorted(Counter(kept["source_id"]).items())))

    included = {sid: d for sid, d in manifest["sources"].items() if d["decision"] == "include"}
    licences = sorted({CARD_LICENCE[d["terms"]] for d in included.values() if d["terms"] in CARD_LICENCE})
    data = DatasetCardData(language="en", license=licences + ["other"], license_name="mixed; see the per-source table",
                           pretty_name="Lantern mini corpus", size_categories="n<1K")
    rows = "\n".join(f"| {sid} | {d['terms']} | {'yes' if d['keep_notice'] else 'no'} |" for sid, d in included.items())
    card = DatasetCard(f"---\n{data.to_yaml()}\n---\n\n# Lantern mini corpus\n\n"
                       f"Version {v2['version']}. Shards, hashes, lineage and removal log: manifest.json.\n\n"
                       f"| source | terms recorded | keep notice |\n|---|---|---|\n{rows}\n")
    (HERE / "build" / "v2" / "README.md").write_text(str(card), encoding="utf-8")
    print("dataset card header:")
    print(data.to_yaml())


if __name__ == "__main__":
    main()
