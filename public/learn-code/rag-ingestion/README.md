# RAG corpus ingestion, citation lineage and freshness: runnable programmes

Python 3.12. Put all files in one folder and run each programme from that folder,
for example `python ingest_and_update.py`. Each `*.stdout.txt` file is the standard output
of a run with Python 3.12.8 on Windows, on a laptop CPU.

| File | What it shows | Needs |
| --- | --- | --- |
| `kestrel_source.json` | The corpus: ten pages of an invented staff handbook in three snapshots, three users with their groups, and ten questions | – |
| `lineage_store.py` | Normalising and hashing versions, chunking by section with character spans, an index that upserts, deletes, filters by permission and checks citations; imported by the others | NumPy |
| `ingest_and_update.py` | Three syncs of the handbook: what is embedded, reused, re-permissioned and deleted; the state of three cached citations; the same syncs through an append-only and a delete-blind pipeline | sentence-transformers |
| `permission_filter.py` | Filtering before ranking, after the top k, or not at all, for every user and question; a permission change reaching the index | sentence-transformers |
| `freshness_clocks.py` | An hour-by-hour simulation of document, index and cache freshness for several sync intervals and cache lifetimes | standard library |
| `audit_fixture.py` | Five invariants checked after the last sync on a correct pipeline and three faulty ones | sentence-transformers |
| `library_bridge.py` | The same syncs with LangChain's indexing API (incremental and full cleanup) and a FAISS `IndexIDMap2` with id removal and an id selector | langchain-core, sentence-transformers, faiss-cpu |

Tested versions: sentence-transformers 6.0.0, torch 2.6.0, NumPy 2.4.4, langchain-core 1.2.14,
faiss-cpu 1.15.0.

The embedding model is `sentence-transformers/all-MiniLM-L6-v2` (Apache-2.0), run on CPU:
384-dimensional sentence embeddings, normalised to unit length. The first run downloads its
weights from the Hugging Face Hub (about 90 MB) unless they are already cached.

`ingest_and_update.py` and `permission_filter.py` also write `lineage.json` and `scores.json`,
which the drawings on the lesson page read. Version ids and chunk keys are SHA-256 hashes and
are the same on every machine; similarity scores can differ in the last digit between
library versions and processors.
