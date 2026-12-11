# Embedding models and vector databases: runnable programmes

Python 3.12. Put all files in one folder and run each programme from that folder,
for example `python similarity.py`. Each `*.stdout.txt` file is the output of a run
with Python 3.12.8 on Windows.

| File | What it shows | Needs |
| --- | --- | --- |
| `build_corpus.py` | Collects the standard library's docstrings into a search corpus and query–passage pairs; writes `stdlib_docs.json` | standard library |
| `embed_corpus.py` | Tokens, encoder, mean pooling and normalising by hand, the same with `SentenceTransformer`, mean against CLS pooling; writes `vectors.npz` | torch, transformers, sentence-transformers and the all-MiniLM-L6-v2 weights (about 90 MB, downloaded on first use unless cached) |
| `similarity.py` | Cosine, dot product and distance agree on unit vectors; an unnormalised vector jumps to the top | NumPy |
| `infonce_numpy.py` | InfoNCE with in-batch negatives and a hard negative, its gradient, and the temperature | NumPy |
| `finetune_mrl.py` | Fine-tunes the encoder with InfoNCE and with the Matryoshka loss; recall at truncated dimensions; writes `truncation.json` | torch, sentence-transformers, the weights; 30 to 45 minutes on a CPU |
| `ann_scratch.py` | Exact search, IVF, product quantisation and HNSW from scratch on the docstring vectors | NumPy; about 3 minutes |
| `faiss_bench.py` | The same indexes in FAISS: recall, query time and memory; writes `ann_bench.json` | faiss-cpu (1.15.0 used), NumPy |
| `filtered_search.py` | Filtering after, during and instead of an HNSW search | faiss-cpu, NumPy |
| `updates_deletes.py` | Which FAISS indexes can remove vectors; tombstones; an update | faiss-cpu, NumPy |
| `memory_sizing.py` | Memory of vectors and HNSW links, checked against FAISS; embedding cost | faiss-cpu, NumPy |

Run `build_corpus.py` first if you want to rebuild the corpus from your own Python
installation; other Python versions give slightly different docstrings and counts, and
then every number below changes a little. `stdlib_docs.json` and `vectors.npz` are
included, so every programme except `embed_corpus.py` and `finetune_mrl.py` runs without
the sentence encoder.

Query times in `faiss_bench.py` depend on the machine and its load and differ from run to
run. `finetune_mrl.py` gives slightly different recall values on other machines and
library versions, because training on a CPU with several threads is not bit-for-bit
repeatable.
