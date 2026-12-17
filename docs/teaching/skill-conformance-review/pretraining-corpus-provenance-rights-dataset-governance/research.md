# Pretraining Corpus Provenance, Rights & Dataset Governance: research record and claim ledger

Author record for the first written revision, 17 December 2026. Pages were read on that
date. "Run" means executed here: Python 3.12.8 on Windows, CPU, standard library, plus
`datasets` 4.8.4 and `huggingface_hub` 1.11.0 for the library bridge, with
`HF_HUB_OFFLINE=1`, `HF_DATASETS_OFFLINE=1`. Nothing was downloaded or installed.

## Scope and ownership

Planned blueprint: `src/learn/data/curriculum/cross-domain-expansion.js`, section
"Language-Model Data, Objectives & Complete Workflows" (sequence: inventory source records
and acquisition context; separate legal permissions from technical accessibility; record
filtering and deduplication lineage; check benchmark overlap and sensitive fields; version
the manifest and removal procedure. Visual: corpus lineage graph, "Can a removed source still
survive in transformed training shards?", following source identifiers through
deduplication and chunking. Practice: a manifest for a small openly usable corpus where each
shard has traceable source records, transformation versions and stated use boundaries.
Review focus: require jurisdiction-specific legal review; teach evidence and traceability
rather than legal conclusions).

Boundary kept throughout: the lesson never states that any use is legal or illegal, and
never interprets a licence's legal effect. Licence and policy texts are quoted only as their
own words (short quotes, each under 15 words) and recorded as evidence; decisions come from
the lesson's example policy file, which says it is an engineering rule, not legal advice.
Section 1 states the boundary once; data-provenance.md repeats it for the programme folder.

This lesson owns: capture-time provenance records (source, locator, hash), declared-terms
records copied from a source's own text or metadata, policy-driven inclusion decisions,
lineage through normalisation, redaction, exact dedup, chunking and sharding, removal by
identifier + dedup lineage + content scan, versioned manifests with parent hashes, word
n-gram benchmark overlap, pattern-based contact-detail redaction and its limits, dataset
cards and `datasets` fingerprints as a library route, and a datasheet-style documentation map.

Linked, not repeated:

- `scientific-file-formats-schemas-reliable-data-i-o`: hashes, manifests, staged publication
  (linked at section 7 of that lesson).
- `data-curation-deduplication-minhash-bloom-filters`: exact and near dedup, keep rules
  (linked at its section 8). Its section 12 mentions contamination checks; this lesson builds them.
- `data-curation-pipelines-curator-models-quality-filtering`: quality filtering (not repeated).
- Next: `train-evaluate-document-a-small-language-model` (planned at the time of writing):
  freezing a corpus version and recording it per run.

Departures from the blueprint, with reasons:

- Order: removal and versioning (sections 5–6) come before benchmark overlap and sensitive
  fields (7–8), because the removal lab needs the lineage just built and RR-03 introduces the
  overlap question from a removal request. All five blueprint stages are covered.
- Only exact dedup is run; near-duplicate dedup is owned by the prerequisite lesson. The
  lesson's point (a dropped copy must name its survivor) holds for any dedup method.
- Added the chunk-boundary limit of chunk-level overlap checks and the short-answer limit,
  both found by running the check on this corpus.
- No file under `src/learn/data/curriculum/blueprints/`: the planned blueprint remains in the
  cross-domain file (same as the sibling LM-batches lesson), because registering one requires
  the shared blueprints index.

Real data: all non-invented texts were already on this machine. Project Gutenberg eBook #11
(file SHA-256 01b38ea4…, the same file the deduplication lesson records), and docstrings plus
licence metadata/files of installed requests 2.32.5, attrs 25.4.0, idna 3.10, certifi
2025.10.5. Created for the lesson and labelled so: forum posts, fan mirror page, quiz,
policy, removal requests. Invented contact details use example.org and an invented number.

Canonical treatments consulted for coverage: Gebru et al. (datasheets), Dodge et al. (C4
documentation audit), Longpre et al. (Data Provenance Initiative), GPT-3 appendix C
(contamination method), Llama 3 report section 3.1 (PII domain filtering), Hugging Face
dataset-card and licence docs, `datasets` cache/fingerprint docs, RFC 9309, PEP 639, CS336
spring 2025 course page (titles only). Ideas adopted: record the source's own terms rather
than an aggregator label (Longpre); n-gram overlap with a minimum n and the 5th-percentile
rule, and flags as evidence with false positives from background text (GPT-3); filters have
distributional costs (Dodge); datasheet questions as documentation map (Gebru).
Not adopted, with reasons: legal analysis of fair use/text-and-data-mining exceptions
(outside scope by the blueprint's instruction); opt-out registries and robots.txt trend
studies (would require claims I did not verify); model unlearning (a model-side topic; the
lesson states only that a removal changes the next corpus version).

## Claim ledger

| # | Claim in lesson | Source and locator | Checked |
| --- | --- | --- | --- |
| 1 | Robots rules "are not a form of access authorization" | RFC 9309 section 1, https://www.rfc-editor.org/rfc/rfc9309.html (Sept 2022) | Page read 2026-12-17; exact sentence quoted |
| 2 | PEP 639 adds License-Expression (SPDX) and License-File, core metadata 2.4; deprecates License field and licence classifiers | https://peps.python.org/pep-0639/ | Page read; status Final |
| 3 | attrs declares License-Expression MIT; requests and certifi use License; idna only the BSD classifier; idna licence file first line "BSD 3-Clause License"; certifi file is a notice block | Local METADATA and licence files; printed in source-inventory.json | Run (capture_sources.py) |
| 4 | Gutenberg header quotes ("at no cost and with almost no restrictions whatsoever"; "check the laws of the country where you are located") | Local eBook file, SHA-256 01b38ea4… | Read from file |
| 5 | MIT, BSD-3 and Apache-2.0 condition quotes | Local licence files of attrs, idna, requests (section 4) | Read from files |
| 6 | "license omission of 70%+ and error rates of 50%+" | Longpre et al. 2023, arXiv:2310.16787 abstract | Abstract read |
| 7 | C4 contains evaluation examples from other benchmarks; blocklist filtering disproportionately removes text from and about minority individuals | Dodge et al. 2021, arXiv:2104.08758 abstract | Abstract read |
| 8 | GPT-3 overlap: lower-case, no punctuation, whitespace words; N = 5th-percentile length, min 8, max 13; dirty = any N-gram overlap; false positives for background text from the web; 13-gram filtering with 200-char window; filtering bug on long documents | Brown et al. 2020, arXiv:2005.14165, appendix C | PDF text extracted locally with PyMuPDF and read |
| 9 | Llama 3 removes domains containing large amounts of PII | arXiv:2407.21783 (HTML v3), section 3.1 / 3.1.1 | Read |
| 10 | Datasheets document motivation, composition, collection process, recommended uses | Gebru et al., arXiv:1803.09010 abstract (v8, Dec 2021) | Abstract read |
| 11 | `datasets` fingerprint: initial from data hash; later = previous fingerprint + hash of transform | https://huggingface.co/docs/datasets/about_cache | Page read; behaviour run (same filter → same fingerprint True) |
| 12 | Dataset card YAML carries licence; Hub licence identifiers apache-2.0, mit, bsd-3-clause, mpl-2.0; `other` with `license_name` | https://huggingface.co/docs/hub/datasets-cards, /repositories-licenses | Pages read |
| 13 | CS336 spring 2025 has two lectures titled Data and Assignment 4 (Common Crawl to filtered, deduplicated data) | https://cs336.stanford.edu/spring2025/ | Page read (titles only) |
| 14 | Every corpus number in prose (25 → 22 records, 2 redactions, f08/f05 dedup, 39 chunks 21/11/7, RR-01 8 dropped 31 remain, keep-latest route f08, RR-02/RR-03 shard effects, overlap flags at n = 13/8/5/3, chunk-boundary miss for b1 at n = 5, b5 answer only at n = 3) | Programme stdout files; JS model probe (node) reproduces the same values | Run; JS and Python agree on all 6 removal states and 8 overlap states |
| 15 | Hash prefixes in prose and drawings (al01/m01 13059a…, f02 26da91… → a627ca…, v1 manifest ee94d2…) | raw-records.jsonl, lineage.jsonl, sha256 of build/v1/manifest.json | Run |

## Resources reviewed for further learning

Gebru et al., Dodge et al., Longpre et al. (abstract pages); HF dataset-cards page (full
page); CS336 course page (schedule titles only, as stated in the lesson).
