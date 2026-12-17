# Corpus provenance programs

Programs for the lesson *Pretraining Corpus Provenance, Rights & Dataset Governance*.
They build a 25-record corpus with a provenance record for every text, carry lineage
through each transform, apply a removal request as a new manifest version and check
the corpus against a six-item quiz. See `data-provenance.md` for where every text
came from.

All programs except `hf_bridge.py` use only the Python standard library. Run them
from this folder with Python 3.12 or newer:

```sh
python corpus_pipeline.py
python corpus_pipeline.py --keep latest --out build/v1-keep-latest
python contamination_check.py
python remove_and_verify.py --request RR-01
python remove_and_verify.py --request RR-01 --build build/v1-keep-latest --out build/v2-keep-latest
HF_DATASETS_OFFLINE=1 python hf_bridge.py
```

`capture_sources.py` is how `raw-records.jsonl` and `source-inventory.json` were made.
It reads an eBook file and an installed `site-packages` folder:

```sh
python capture_sources.py --gutenberg pg11.txt --site-packages <path to site-packages>
```

Its output depends on the installed package versions (requests 2.32.5, attrs 25.4.0,
idna 3.10, certifi 2025.10.5 here), so the lesson uses the shipped snapshot.

## Files

| File | What it is |
| --- | --- |
| `capture_sources.py` | Builds the raw records and the source inventory from local files |
| `source-inventory.json` | One entry per source: origin and declared terms, copied without interpretation |
| `raw-records.jsonl` | 25 raw records: ID, source, locator, capture date, text, text SHA-256 |
| `notices/` | The licence file of each package whose docstrings appear here, copied unchanged |
| `created/` | The invented forum posts, fan page and quiz written for this lesson |
| `policy.json` | The lesson's example inclusion policy |
| `provenance_common.py` | Hashing, JSON Lines helpers and word n-grams |
| `corpus_pipeline.py` | Policy gate, normalisation, redaction, dedup, chunking and sharding |
| `removal-requests.json` | Three removal requests (author, source, quiz item) |
| `remove_and_verify.py` | Applies one request, writes the next manifest version and verifies it |
| `contamination_check.py` | Word n-gram overlap between quiz items and the corpus |
| `hf_bridge.py` | The same corpus through Hugging Face `datasets` and a dataset card |
| `build/` | The outputs of the commands above: manifests, lineage and shards |
| `*.stdout.txt` | The printed output of the runs shown in the lesson |

The shown outputs came from Python 3.12.8 on Windows, with `datasets` 4.8.4 and
`huggingface_hub` 1.11.0 for `hf_bridge.py`. The `datasets` fingerprints depend on
file locations and library versions and will differ on another machine; every other
printed value is deterministic. Manifest hashes include the hash of
`corpus_pipeline.py`, so editing the program changes them.
