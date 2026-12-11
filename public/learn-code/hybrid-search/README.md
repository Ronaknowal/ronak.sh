# Hybrid search programmes

These programmes build every stage of a hybrid retriever on a 72-document knowledge base and measure it on 48 labelled questions. They run on a CPU in a few minutes; `rerank.py` takes longest.

## Set up

```sh
python -m venv .venv
# Windows PowerShell: .venv/Scripts/Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
```

The versions in `requirements.txt` are the ones the saved outputs came from (Python 3.12.8, CPU). The first run of a programme that loads a model downloads it from Hugging Face (all-MiniLM-L6-v2 about 90 MB, the MiniLM cross-encoder about 90 MB, bert-base-uncased about 440 MB).

## Run order

| Programme | What it does | Needs |
| --- | --- | --- |
| `bm25_scratch.py` | inverted index and BM25 with Lucene or Robertson–Spärck Jones IDF; traces the four-document example | — |
| `bm25_library_bridge.py` | compares the scratch scorer with `rank_bm25.BM25Okapi` | rank-bm25 |
| `splade_activation.py` | the SPLADE term-weight formula on an untrained BERT masked-language-model head | transformers |
| `dense_retrieval.py` | encodes documents and questions with all-MiniLM-L6-v2; writes `saved-results/dense_scores.json` | sentence-transformers |
| `retrieval_metrics.py` | recall@k, reciprocal rank and nDCG@k; checks nDCG against scikit-learn | scikit-learn (optional) |
| `fusion.py` | RRF and min–max convex fusion; chooses k and α on validation questions, scores test questions once | `dense_scores.json` |
| `cross_encoder_inside.py` | runs the cross-encoder by hand and with `CrossEncoder.predict` | sentence-transformers |
| `maxsim.py` | late-interaction MaxSim on MiniLM token vectors; reranks the fused top 20 | `dense_scores.json` |
| `rerank.py` | cross-encoder reranking of the fused top K for 11 values of K, with timings | `dense_scores.json` |

`hs_data.py` holds the shared loading and tokenisation code. `saved-results/` holds each programme's printed output (`<programme>.txt`) and the JSON files the lesson's figures read. Timings in `rerank.txt` were measured on one laptop CPU and change from run to run; yours will differ.

## Data

`data/corpus.jsonl` and `data/queries.jsonl`; see `data-provenance.md` for how they were made, their hashes and their limits.
