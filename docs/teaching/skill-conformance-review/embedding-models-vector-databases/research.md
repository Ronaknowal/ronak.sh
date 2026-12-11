# Embedding Models & Vector Databases — design and research record (revision 1)

Mode: full rewrite (owner-requested), 10 December 2026. Topic id `embedding-models-vector-databases`, route and manifest entry unchanged; topic file `src/learn/data/topics/embedding-models-vector-db.jsx`. Not in the deep-research registry before this revision, so the full pass was done; add it when the coordinator applies the ledger row.

## Learning contract

Learner: has read RAG (pipeline, chunking, end-to-end retrieval metrics), k-NN and k-means; knows cross-entropy (Loss Functions, which also introduces InfoNCE) and that a transformer encoder maps tokens to vectors. Outcomes (as in the lesson opening): trace text → word pieces → encoder → token vectors → pooling → unit vector; choose a metric and avoid the normalisation bug; compute InfoNCE with in-batch and hard negatives and explain the temperature's effect on the gradient; fine-tune with InfoNCE and Matryoshka loss and evaluate truncation; separate model recall from ANN recall and read MTEB versions; build flat, IVF, PQ/ADC and HNSW from scratch and measure recall/time/memory with FAISS; plan filtering by selectivity, handle deletes and shards; size memory and embedding cost.

## Coverage and ownership map

| Idea | Decision | Owner / where |
| --- | --- | --- |
| Bi-encoder anatomy, pooling, normalisation | Core here | §1 drawing + `embed_corpus.py` |
| Bi- vs cross-encoder | Core here (division of labour); re-ranking itself linked | §1; Hybrid Search owns re-ranking |
| Cosine/dot/L2, normalisation bug | Core here | §2 drawing + `similarity.py` |
| InfoNCE, in-batch and hard negatives, temperature, gradient | Core here; cross-entropy recalled from Loss Functions | §3 lab + `infonce_numpy.py` |
| Training recipes (SBERT, DPR, E5, GTE, decoder-based last-token pooling, prefixes) | Core summary with sources | §3 |
| Fine-tuning on own pairs, split by module, choose on validation | Core here | §4 `finetune_mrl.py` |
| Matryoshka loss and truncation | Deeper branch here | §5 lab |
| MTEB, MMTEB, MTEB(eng, v2), RTEB; nDCG/MRR | Core here; end-to-end metrics in RAG | §6 table |
| Exact search cost, ANN recall definition | Core | §7 + scaling plot |
| IVF, PQ/ADC, binary/scalar quantisation, re-scoring | IVF core, PQ deeper | §8 lab, §9 drawing |
| HNSW level distribution, heuristic, ef, memory | Core | §10 lab + `ann_scratch.py`, FAISS bench and recall–latency plot |
| Filtering strategies, tombstone deletes, sharding/replication, DiskANN | Core summary from docs | §11 lab + `filtered_search.py`, `updates_deletes.py`, shards drawing |
| Memory and embedding-cost sizing | Core | §12 lab + `memory_sizing.py` |
| BM25, hybrid fusion, re-ranking | Linked only | hybrid-search-dense-sparse-reranking (rewritten next) |
| Chunking, prompt assembly, end-to-end RAG evaluation | Linked only | retrieval-augmented-generation-rag (being rewritten) |
| Vendor comparison tables, leaderboard rankings | Deliberately omitted | Leaderboard changes monthly; secondary sources disagree (see ledger) |
| ScaNN/anisotropic quantisation, LSH, multi-vector (ColBERT) | Omitted with reason | Not needed for the stated outcomes; ColBERT belongs with re-ranking/hybrid |

Overlaps noted by the review: the published `vector-databases` topic (position 1024) and the planned `sentence-transformers-dense-retrieval-e5-gte-bge` and `contrastive-learning-simclr-moco-infonce-loss` topics. This lesson owns the mechanisms listed above; a destination note for those topics is not needed now because they are planned, and their authors should link §3 and §7–§11 here.

## Real data

Python 3.12.8 standard-library docstrings (PSF License), extracted with `ast` (no imports). 6,521 docs; 1,396/354/335 train/val/test pairs split by top-level module, deduplicated across splits. Encoder: local all-MiniLM-L6-v2 (HF cache, revision as cached; no download). Only that sentence-embedding model is in the local cache (also bert-base-uncased, a cross-encoder and others not used), so the Matryoshka comparison trains its own MRL model from it rather than comparing to a published MRL model. Synthetic clustered vectors (seeded) are used only for the timing scale, labelled as such.

## Claim ledger (all read 10 December 2026)

| Claim | Source and locator | Status |
| --- | --- | --- |
| SBERT: 65 h vs ~5 s for most similar pair in 10,000 sentences | arXiv 1908.10084 abstract | verified |
| E5: CCPairs, weak supervision, contrastive; first to beat BM25 on BEIR zero-shot | arXiv 2212.03533 v2 abstract | verified |
| GTE: multi-stage contrastive; 110M model beats OpenAI API | arXiv 2308.03281 abstract | verified |
| MRL loss over nested dims; Figure 2 = as accurate as FF at every size (ImageNet linear); experiments on vision and BERT pretraining | arXiv 2205.13147 PDF §3, §4.2, Figure 2 caption (text extracted) | verified; old lesson's "Figure 3" and "0.5–1% on MTEB" not supported, removed |
| MTEB: 8 tasks, 58 datasets, 112 languages; no method dominates | arXiv 2210.07316 abstract | verified (EACL 2023 per prior review) |
| MMTEB: 500+ tasks, 250+ languages; ICLR | arXiv 2502.13595 v4 abstract/comments | verified |
| MTEB(eng, v2), `mteb.get_tasks`, `mteb.evaluate` | github.com/embeddings-benchmark/mteb README | verified |
| RTEB: beta, 1 Oct 2025, open + private sets, NDCG@10, 20 languages | huggingface.co/blog/rteb | verified (counts differ between blog and later NeurIPS abstract; lesson quotes no counts) |
| Leaderboard leaders | secondary blogs disagree (Gemini 68.32 on old set vs 75+ on v2) | not stated in lesson, by design |
| HNSW level ⌊−ln(unif)·mL⌋, mL = 1/ln M, Mmax0 = 2M, heuristic, Kleinberg background | arXiv 1603.09320 v4 PDF Alg. 1 line 4, §4.1, Alg. 4, §2.2 | verified; review finding 1 formula corrected |
| HNSW memory: links 4(2M + M/(M−1)); FAISS 144.2 B/vector at M = 16 incl. 12 B bookkeeping | derivation + `memory_sizing.py` run | verified by run |
| PQ/ADC | Jégou, Douze, Schmid, TPAMI 2011 (doi 10.1109/TPAMI.2010.57) | standard reference; mechanism verified by `ann_scratch.py` and the PQ drawing model |
| DiskANN: PQ-compressed vectors in memory, graph + full vectors on SSD; 1B points, 64 GB, >95% 1-recall@1, <3 ms | NeurIPS 2019 abstract and paper text (lines "compressed vectors are cached in memory", "We store the compressed vectors of all the data points in memory") | verified; review finding 6 corrected |
| FAISS `remove_ids` on Flat, IVFFlat, IDMap; not on HNSW | FAISS wiki "Special operations"; run in FAISS 1.15.0 (`remove_ids not implemented`) | verified |
| FAISS HNSW + IDSelector: fixed-ef walk, recall falls with selectivity | `filtered_search.py` run | verified by measurement |
| hnswlib: filtered search stops only with ef allowed results; markDelete only flags | hnswalg.h (master) `searchBaseLayerST`, `markDelete` comment | verified |
| Qdrant: filterable HNSW extra edges, "starts to fall apart", full_scan_threshold (KB); deletes marked, vacuum optimizer, deleted_threshold; shards fan-out, shard_key, replication_factor default 1 | qdrant.tech docs: concepts/indexing, ops-optimization/optimizer, scaling/distributed_deployment | verified |
| pgvector v1.0.0: m 16, ef_construction 64, ef_search 40, filtering advice, iterative scans default for HNSW in 1.0 | github.com/pgvector/pgvector README | verified; "0.8.0" not stated on the page so not used |
| OpenAI text-embedding-3: 1536/3072 dims, `dimensions`, renormalise when shortening, ~62,500 pages/$ (≈ $0.02/M tokens) | developers.openai.com/api/docs/guides/embeddings | verified |
| MultipleNegativesRankingLoss = InfoNCE, scale 20; MatryoshkaLoss = weighted sum | sentence-transformers 6.0.0 source (inspected) and equal loss values on one batch in `finetune_mrl.py` | verified by run |
| DPR in-batch negatives; InfoNCE (CPC) | arXiv 2004.04906; arXiv 1807.03748 | standard citations |

## Removed from the previous version (and why)

Wrong HNSW probability formula; "2–5× graph overhead / 600–900 GB" (contradicted its own formula); invented MTEB heatmap, BEIR figures, recall–latency curves and pgvectorscale/Qdrant speed claims; unsourced "4 ms p50", "8–16 hours build", "96% at M=16, ef=50"; BGE-M3 licence error; Codestral-embed default claim; Watts–Strogatz navigability attribution; "Faiss pre-v1.7 no deletions"; DiskANN "hot nodes only"; the mis-read 3% recall → 300K documents argument; the MRL "simulation"; vendor-ranking decision tables. Retained after correction: bi/cross-encoder split, L2² = 2 − 2cos, InfoNCE with in-batch negatives and τ, HNSW layering and greedy descent, IVF with n_probe, PQ with ADC, binary quantisation with re-scoring, MRL nested loss, filtered-ANN discussion, the failure modes (as a table), the 307 GB / 96-byte / $ arithmetic.

## Concept-transition map (abbreviated)

Each H2 opens with the limitation of the previous one: one vector per text (§1) → how to compare vectors (§2) → why vectors of related texts are close at all (§3) → whether training on your data helps and how to measure it (§4) → making vectors smaller (§5) → choosing a model from benchmarks (§6) → finding nearest vectors fast (§7) → partitioning (§8) → compressing (§9) → graph walking (§10) → what a database adds (§11) → what it costs (§12) → failures (§13). Recall is defined twice deliberately and the second use is flagged (§4, §7).
