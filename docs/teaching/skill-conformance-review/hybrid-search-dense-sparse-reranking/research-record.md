# Hybrid Search — research record and claim ledger (revision 1)

Author record for the full rewrite of `src/learn/data/topics/hybrid-search.jsx`, 10 December 2026. Sources were read on that date unless noted. "Read" means the cited part of the page or PDF text was opened; abstracts are marked as abstracts.

## Scope and ownership

- Owned here: inverted index and BM25 (k₁, b, IDF variants), learned sparse retrieval (SPLADE mechanism), using a dense bi-encoder as the second channel, fusion (RRF, min–max convex combination, why scales differ, per-list weights), rerankers (cross-encoder, late interaction/MaxSim), shortlist depth versus time, ranking metrics (recall@k, MRR, nDCG) on a labelled set with a validation/test split.
- Linked, not re-taught: RAG pipeline (`retrieval-augmented-generation-rag`), bi-encoders, cosine and ANN indexes (`embedding-models-vector-databases`), attention (`self-attention-multi-head-attention`), the MLM head (`masked-language-modeling-bert-style`). Those two RAG/embedding lessons were being rewritten in parallel; only their route ids are used.
- Planned owners named only in the ending: `language-model-batches-attention-masks-loss-alignment` (next on the route), `rag-corpus-ingestion-citation-lineage-freshness`.
- Canonical treatment checked: Robertson & Zaragoza (2009) for BM25; Lin, Nogueira & Yates (2021) for multi-stage ranking (abstract and scope only). Manning, Raghavan & Schütze's IR book pages refused connections on 10 December 2026 and were not used.

## Claim ledger

| Claim in the lesson | Source and locator | Status |
| --- | --- | --- |
| BM25 = Σ idf · tf(k₁+1)/(tf + k₁B), B = 1 − b + b·dl/avdl | Robertson & Zaragoza, FnTIR 3(4) 333–389, 2009, eqs. 3.12–3.15 (PDF text extracted) | read; the survey's 3.15 omits (k₁+1), section 3.5.1 states the variant does not change ranking |
| IDF without relevance info = log((N − n + 0.5)/(n + 0.5)) | same, eq. 3.3 | read |
| Typical ranges 0.5 < b < 0.8, 1.2 < k₁ < 2; best values depend on data | same, section 3.5 | read |
| Negative IDF when n > N/2 | arithmetic from eq. 3.3; rank_bm25 source comment says the same | computed (bm25_scratch.txt) |
| Lucene IDF log(1 + …), defaults k₁ 1.2, b 0.75 | Lucene 9.11 BM25Similarity javadoc | read |
| rank_bm25 BM25Okapi: k₁ 1.5, b 0.75, ε 0.25, negative IDF floored to ε·mean IDF | installed rank-bm25 0.2.2 source (`inspect.getsource`) | read; bridge run matches scores to 0.00e+00 |
| RRF formula, k = 60 fixed in a pilot, near-optimal but not critical; beat Condorcet, CombMNZ, best system on TREC tasks | Cormack, Clarke & Büttcher, SIGIR 2009 (PDF text extracted), section 1 | read |
| Elasticsearch RRF: 1/(k + rank), rank_constant default 60 | Elastic docs "Reciprocal rank fusion" | read |
| Convex combination beats RRF in- and out-of-domain; agnostic to normalisation; sample-efficient; RRF sensitive to its parameter | Bruch, Gai & Ingber, arXiv 2210.11934 v2 (4 May 2023), abstract | abstract only; lesson says so |
| Weaviate α = 1 pure vector, α = 0 pure keyword; relativeScoreFusion default from v1.24 | Weaviate docs "Hybrid search" | read |
| SPLADE: MLM-logit importance (eq. 1), log-saturated sum (eq. 2), FLOPS regulariser (eq. 4), max pooling (eq. 6), \|V\| = 30522 | SPLADE v2, arXiv 2109.10086 (PDF text extracted), sections 3.1–3.2 | read |
| SPLADE SIGIR 2021, sparsity regularisation and log-saturation, inverted index | arXiv 2107.05720 abstract | abstract |
| ColBERT: independent encoding, precomputed document representations, late interaction, SIGIR 2020 | arXiv 2004.12832 abstract | abstract |
| ColBERTv2: residual compression, 6–10× smaller footprint, NAACL 2022 | arXiv 2112.01488 abstract | abstract |
| BERT reranking: 27% relative MRR@10 improvement on MS MARCO | Nogueira & Cho, arXiv 1901.04085 abstract | abstract |
| Cross-encoder model: MS MARCO trained, Apache 2.0, 74.30 NDCG@10 DL19, 1,800 docs/s V100 | Hugging Face model card cross-encoder/ms-marco-MiniLM-L6-v2 | read |
| BM25 robust zero-shot baseline; reranking and late interaction best on average at high cost; 18 datasets | BEIR, arXiv 2104.08663 abstract (NeurIPS 2021 D&B) | abstract ("18 publicly available datasets", 10 systems) |
| nDCG origin | Järvelin & Kekäläinen, ACM TOIS 20(4) 422–446, 2002, doi 10.1145/582415.582418 | bibliographic metadata via search; definition used is the standard log₂(rank+1) discount, computed and checked against scikit-learn |
| Every number about this knowledge base (BM25 scores, cosines, fusion tables, SPLADE weights, cross-encoder logits, MaxSim, depth table, timings) | `public/learn-code/hybrid-search/saved-results/*.txt` from the programmes, Python 3.12.8, CPU | measured; timings vary |

## Removed or changed claims from the April version

- "BM25 has no parameters" (contradicted by k₁, b): removed.
- "RRF consistently within a few points of tuned weighted sum / requires no tuning / use as default": replaced by the Cormack and Bruch findings and this set's measurement (k = 60 below dense alone).
- "Adjust RRF k to reduce the sparse channel": now taught as the error it is; per-list weights instead.
- "Cross-encoders about 100× slower per pair", "calibrated against human annotation", "degrade gracefully out of domain", "bge-reranker-v2-m3 distilled", "single-digit ms at billion scale", "10–20% recall gain", "50–200 ms", "50–200 pairs/s", "curve flattens after K = 20": all removed as unsourced; replaced by this lesson's own measurements and their limits.
- Weaviate code with `HybridFusion.RANKED` and Cohere `rerank-english-v3.0` code: removed (not runnable offline; versions not checked). The Weaviate α convention and default fusion are stated from the docs.
- The track-closing ending: replaced with the actual next lesson on the route.

## Findings from the measurements that shaped the text

- The MS MARCO cross-encoder lowered quality on this knowledge base at every K ≥ 2 (test nDCG@10 0.929 fused → 0.873 at K ≥ 30). Per-question inspection (author run, 10 December 2026): it promotes documents about a sibling controller or the same topic over the right identifier (q33 → D06 for the B controller; q42, q43 similar) and pushes some paraphrase answers down the list (q18 keeps D37 first but D38 falls, nDCG@10 0.950 → 0.760; q23, q25 and q26 similar), while three test questions improve (q04, q22, q32). The lesson presents this as the measured out-of-domain failure and keeps the "no reranking" decision tied to the validation result (1.000 → 0.975).
- Untrained SPLADE activation on bert-base-uncased: 3,947 / 30,522 non-zero weights for D22's sentence; punctuation and function words have the largest weights; expansions (nights, warm, days) appear.
