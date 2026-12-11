# Retrieval-augmented generation: runnable programmes

Python 3.12. Put all files in one folder and run each programme from that folder,
for example `python retrieve_eval.py`. Each `*.stdout.txt` file is the output of a run
with Python 3.12.8 on Windows, on a laptop CPU.

| File | What it shows | Needs |
| --- | --- | --- |
| `help_centre.json` | The corpus: 29 help-centre pages of an imaginary outdoor shop | – |
| `questions.json` | 54 questions with the evidence sentences and short answers that answer them | – |
| `returns_policy_2025.json` | An older version of the returns page, for the update example | – |
| `rag_common.py` | Corpus loading, three chunkers, BM25, reciprocal rank fusion, the metrics and prompt assembly; imported by the others | standard library |
| `chunking.py` | Evidence split by chunk boundaries and retrieval recall for 37 window sizes and overlaps and four chunking strategies | sentence-transformers |
| `retrieve_eval.py` | BM25, dense, hybrid and reranked retrieval scored with recall@k, MRR and nDCG@10 | sentence-transformers |
| `library_bridge.py` | The same steps with `rank_bm25`, `sentence_transformers.util.semantic_search`, FAISS and `CrossEncoder.rank` | rank_bm25, sentence-transformers, faiss-cpu |
| `assemble_prompt.py` | The numbered-source prompt for one question and how it fits a 1,024-token window | sentence-transformers, transformers |
| `generate_eval.py` | GPT-2 answers closed-book, with retrieved sources and with the evidence alone; a stage-by-stage diagnosis | transformers, sentence-transformers, torch |
| `citation_check.py` | Citation recall and precision on answers written to test a simple checker | standard library |
| `injection_demo.py` | An instruction planted in a customer-written page reaches the prompt; a control run without it; filtering by trust | transformers, sentence-transformers, torch |
| `index_updates.py` | Updating a page: an append-only index keeps the old version, upsert by document id replaces it | sentence-transformers |

Tested versions: sentence-transformers 6.0.0, transformers 5.5.4, torch 2.6.0, NumPy 2.4.4,
rank_bm25 0.2.2, faiss-cpu 1.15.0.

Models, all run on CPU:

- `sentence-transformers/all-MiniLM-L6-v2` (Apache-2.0): 384-dimensional sentence embeddings,
  mean pooling, normalised vectors; input is cut at 256 word pieces.
- `cross-encoder/ms-marco-MiniLM-L-6-v2` (Apache-2.0): scores a (question, passage) pair;
  trained on MS MARCO passage ranking.
- `gpt2` (MIT): the 124-million-parameter GPT-2 from 2019, used as the generator. It is a
  base language model that continues text; it was never tuned to follow instructions.

The first run of a programme downloads the weights it needs from the Hugging Face Hub
(about 90 MB, 90 MB and 550 MB) unless they are already cached. After that the
programmes run offline.

`chunking.py`, `retrieve_eval.py`, `assemble_prompt.py` and `generate_eval.py` also write
`chunking_grid.json`, `ranks.json`, `prompt_budget.json` and `answers.json`, which the
figures on the lesson page read. The timings printed by `retrieve_eval.py` depend on the
machine and change from run to run.

Where the data comes from: see `data-provenance.md`.
