# Embedding Models & Vector Databases — skill-conformance review

Reviewed: 2026-12-08, source as of commit 472a8301 (no working-tree changes to this topic; last changed in 42b9cbba, 2026-09-28; first written in 2916b0d3, 2026-04-21). Reviewer: independent.
Verdict: material improvements — **FULL rewrite required**

## Scope and status

- Source: `src/learn/data/topics/embedding-models-vector-db.jsx` (one hand-written file, 903 lines, sha256 `130b8592…`; the object has no `slug` field), using only the old shared primitives (`StepTrace`/`TokenStream`, `Heatmap`, `Plot`, `MathBlock`, `CodeBlock`, `Callout`). No manuscript, lab components, topic CSS, programme bundle, saved results, claim ledger or deep-research registry entry.
- **No ledger row** in `docs/teaching/lesson-delivery-progress.json`. Inventory: level advanced, section "Long Context & Retrieval" (position 195, after RAG), content and implementation `not-started`, design `individual-design-required`, `prerequisiteIds: []`, no topic note. **A later rewrite must produce a first `ledger-row-proposal.json` in this folder at revision 1, with no `previousRevisions`**, and the delivery record it names. Note the overlap with the published `vector-databases` topic (position 1024, "Vector Databases & Annotation") and the planned `sentence-transformers-dense-retrieval-e5-gte-bge` and `contrastive-learning-simclr-moco-infonce-loss`; the rewrite's coverage map must decide what this lesson owns.
- April 2026 template, judged against the full current standard (SKILL.md failure modes, `references/review.md`, visuals-and-labs, teaching, examples-and-code, practice-and-resources, the "models" domain strategy, the LLM and inference visual vocabularies).

### Why a full rewrite, not targeted fixes

1. **The HNSW level formula is wrong**, and so are the memory claims that size the whole production section (findings 1–2).
2. **No printed programme output reproduces**; the IVF and PQ recalls are overstated by 0.37 and 0.58 (finding 3). The MRL "simulation" is not MRL (finding 4).
3. **Quantitative figures are invented or contradictory**: the MTEB heatmap, the recall–latency plot, the pgvectorscale comparison, "leaderboard as of April 2026" (findings 5–6).
4. **Labs: none.** The topic's mechanisms (HNSW layers and greedy descent, IVF cells and n_probe, PQ codebooks, MRL truncation, filtered search) are each a natural live investigation; the page has a text step trace with letters for nodes, one heatmap used as a table and one collapsed plot.
5. **Practice**: five prose exercises with **no hints and no solutions**.
6. **Research basis**: none recorded; model and database facts stated from memory.
7. **Required sections**: practice and resources endings exist, but no recap, no next-step ending, no annotated resources (the "Further reading" is a paragraph). **0 links to earlier lessons**: the published RAG lesson (the previous topic, referred to as "The RAG topic"), k-Nearest Neighbors (`k-nearest-neighbors-knn`) and k-Means & Hierarchical Clustering (`k-means-hierarchical-clustering`, which IVF and PQ use) are not linked; the "Hybrid Search topic" and "GraphRAG and Agentic RAG topic" are named without links.

Retain after correction: the bi-encoder/cross-encoder division of labour; L2² = 2 − 2·cos for unit vectors; InfoNCE with in-batch negatives and temperature; HNSW layering and greedy descent; IVF with n_probe; PQ with ADC (the 96-byte / 32× example is right); binary quantisation with full-precision rescoring; MRL's nested prefix loss; the filtered-ANN discussion; the failure modes (encoder mismatch, deletions, stale embeddings, recall gaps, model drift, domain shift, ingestion cost, missing hybrid search).

## Material findings

1. [A] **HNSW layer probability is wrong.** §3 writes `P(node at layer l) = (1 − e^{−1/m_L})^l ≈ e^{−l/m_L}`. The two sides are not approximately equal: with the lesson's own m_L = 1/ln 16, the left side is **0.9375^l** (0.94, 0.88, 0.82 for l = 1, 2, 3 — almost every node would reach high layers) and the right side is **16^{−l}** (0.0625, 0.0039, 0.00024). HNSW draws ℓ = ⌊−ln U · m_L⌋, so P(ℓ ≥ l) = e^{−l/m_L}. Fix: derive it from the sampling line in the code (`_sample_level`) and draw the expected layer populations for N nodes.
2. [A] **Memory figures contradict the lesson's own formula.** §8 says 100M × 768 FP32 needs 307 GB "plus 2–5× overhead for the graph adjacency structure … Total … 600–900 GB"; the formula printed two paragraphs later gives the graph as N·M·2·4 B = **12.8 GB** (≈ 4 % of the vectors), and the worked FP16 example (154 GB + 13 GB) agrees with the formula, not the prose. "With PQ compression (32×), the vectors themselves drop to ~10 GB" is right. §3's Recall@10 "0.95–0.99, meaning at most 1–5 of the 10 returned documents are not in the exact top-10" should be 0.1–0.5 on average. Failure mode 4 reads a 3 % Recall@10 gap as "3 % of 10M relevant documents = 300K documents systematically unretrievable", which confuses per-query top-k recall with corpus coverage.
3. [A/D] **No printed output reproduces** (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2; blocks run as rendered, 4b–4d with 4a's `brute_force_search` in scope; `scratchpad/review/srv5/emb/code/`):
   - 4a: printed indices `[4721 8032 1253 6609 2145]`, scores 0.3891 …; actual **`[72 1812 7880 7640 2782]`, 0.3601 0.3346 0.3010 0.2968 0.2892**.
   - 4b SimpleHNSW: printed Recall@10 0.941; actual **0.864** (and not reproducible: `_sample_level` uses the unseeded global `np.random`).
   - 4c IVF K = 128, n_probe = 16: printed **0.882**; actual **0.516**.
   - 4d PQ M = 16: printed **0.847**; actual **0.272**. The memory lines (5.1 MB, 0.2 MB, 32×) are right.
   - 4e "MRL": printed 0.614 / 0.749 / 0.851 / 0.924 / 1.000 for 32–512 dims; actual **0.305 / 0.601 / 0.874 / 0.987 / 1.000**.
   - 4b, 4c and 4d call `brute_force_search` without defining it, so they fail on their own (Copy/Download gives a broken file).
   - The §2 brute-force timings ("4–8 seconds per core", "FAISS flat on a V100 or A100 … 30–80 ms" for 100M × 768 FP32 = 307 GB, which does not fit in one GPU's memory) and "none of them scale linearly as the corpus doubles" (exact search is linear) are unsourced or wrong. §8's heading "Sub-10M vectors: brute force is fine" contradicts its first paragraph (1M flat on CPU 50–200 ms, "not for interactive search").
4. [A/C] **The MRL code is not MRL and the conclusion does not follow.** 4e multiplies random Gaussian vectors by an exponential variance decay; any vectors whose variance falls with index truncate gracefully, MRL-trained or not, and no "standard model" is simulated. The prose then claims "A standard model trained without the MRL objective typically drops to near-random recall when its embeddings are truncated" and "Models trained this way pay … roughly 0.5–1 % on MTEB retrieval" (the MRL paper does not evaluate MTEB). Fix: either label it as a variance-decay toy, or compare a saved MRL model's truncation with a non-MRL model's on a small saved set (exercise 4 already asks for exactly this).
5. [C/A] **Invented or unsourced benchmark figures.** The "MTEB score snapshot — April 2026" heatmap (Voyage-3 68.1 retrieval … Nomic-v1.5 51.4 rerank) and the "BEIR subset … Voyage-3 ≈ 68 %, Gemini Embedding 001 67.7 % …" paragraph have no source, mix English, multilingual and BEIR numbers, and disagree with the next paragraph: §5 says Gemini Embedding 001 (68.32) tops the English leaderboard "followed by … Qwen3-Embedding-8B", while the embedding decision table gives Qwen3-Embedding-8B **70.58** (its MMTEB multilingual mean), higher than the leader. The recall–latency plot ("10M vectors at d = 768 (approximate)") is invented and, drawn on a linear axis to 2,800 ms, collapses HNSW, IVF and HNSW + PQ into one vertical line at the left edge; its "HNSW (ef=50)" series varies ef. Evidence: `recall-latency-plot-collapsed-1280.png`. Fix: compute recall–latency on a saved local benchmark with a log latency axis, or cite ann-benchmarks/MTEB tables with dates.
6. [A] **Database and model facts stated from memory or contradictory.** pgvectorscale: the prose says "11.4× higher query throughput than vanilla **Qdrant** at 50M vectors and 99 % recall" (Timescale's own benchmark claim, needs its locator and "vendor benchmark" label); the decision table says "11.4× QPS gain over vanilla **[pgvector]**". Qdrant "4 ms p50 on filtered queries" has no source. "Qdrant (v1.9+) … support native hybrid": sparse vectors arrived in 1.7 and server-side fusion in the 1.10 Query API; check and cite. BGE-M3 is under the **MIT** licence, not "Apache 2.0" (the decision table attributes Apache 2.0 and "dense+sparse+multi vector in one model" to "BGE-M3 or Nomic-embed-v1.5"; only BGE-M3 has the three modes). "FlagAI/BAAI" should be FlagEmbedding/BAAI. "Mistral's Codestral-embed is the current default for code retrieval" has no source. "Faiss pre-v1.7 … did not support true deletions": FAISS IVF indexes have had `remove_ids` much longer, while HNSW in FAISS still does not support removal. DiskANN "caches only the hot nodes": it also keeps PQ-compressed vectors of every point in DRAM, which is what makes the SSD reads few. Watts–Strogatz (1998) showed short paths; navigability of greedy routing is Kleinberg (2000). The decision table's "≈ $2 per million docs ingested" contradicts failure mode 7's 500 tokens per document ($10 per million at $0.02/M tokens).
7. [D] **Practice has no hints or solutions.** All five exercises are prompts; exercises 1–3 are computable with the lesson's own code and should carry expected curves; exercise 5 needs a paid API key and a 200-pair set the learner must build, with no supplied alternative.
8. [E] **Page-level sideways overflow with a 32 px font: 533 px at 390 and 173 px at 768; 81 px at 390 with the normal 16 px font.** Source: the §3 cosine display equation (`cosine(u, v) = u·v/(‖u‖‖v‖) = u·v (when ‖u‖ = ‖v‖ = 1)`). 1280 clean.
9. [E] **Text below 12 px at the normal 16 px font.** MTEB heatmap labels and cells 10 px (29–35 nodes); token-stream and step-trace labels 10 px, step body and Prev/Next 11 px; KaTeX scripts in the HNSW layer equation 9.7 px; "Pause & reflect" 9 px.
10. [E] **Unnamed code blocks.** All 7 render as `embedding-models-vector-databases-example-01.py` … `-05.py`, `-06.txt`, `-07.txt`; blocks 6–7 are the two decision tables typed as code.
11. [B/E] **Raw notation in rendered text.** `m_L`, `b_vec`, `ef_search`, `n_probe` in prose and the plot legend; `v ∈ R^768` in the token stream; `L2²(u,v)` in inline code. Typeset symbols; keep parameter names in code style and explain them once.

## Diagram and illustration gaps

1. **What an embedding is (canonical picture).** Currently a token stream (`"explain kernel trick" → embed → v ∈ R^768 → ANN index → top-5`). Proposed: tokens → encoder → token vectors → pooling (CLS, mean, last-token drawn as three alternatives) → normalised vector on a unit circle/sphere projection, with a query and three documents and their angles.
2. **Contrastive training geometry.** Currently a formula. Proposed: a batch drawn as a query–document similarity matrix with the positive diagonal, in-batch negatives and one hard negative marked, and the effect of τ on the softmax row.
3. **Lab: HNSW.** Currently a text trace with node letters. Proposed: a 2-D point set with layers drawn stacked; controls M and ef_search; the greedy path from the entry point traced layer by layer to the query, visited nodes counted, recall against exact top-k computed live (or from saved runs). Practice values outside the reachable grid.
4. **Lab: IVF.** Proposed: Voronoi cells from k-means over 2-D points; controls K and n_probe; probed cells shaded, true neighbours that fall in unprobed cells marked as misses.
5. **PQ codebooks and ADC.** Proposed: one vector split into M sub-vectors, each snapped to its codebook centroid (index shown as a byte), and the ADC lookup table summed for one stored code.
6. **MRL truncation.** Proposed: recall@10 versus kept dimensions for a saved MRL model and a non-MRL model on the same passages.
7. **Filtered search.** Proposed: the HNSW drawing with ineligible nodes greyed out, showing post-filter top-k emptying and the connectivity break the prose describes.
8. **Memory budget.** Proposed: stacked bars (vectors, graph links, PQ codes) for N and d controls, computed from the §8 formula.

## Minor findings

1. "In 2023, one commercial model dominated production RAG deployments; by 2026 …", "the 2022–2023 wave … numbered well over twenty products" are unsourced scene-setting.
2. "M = 16, ef_search = 50 give roughly 96 % recall on common ANN benchmarks"; "HNSW at 100M … p95 ≈ 12 ms"; "build … 8–16 hours on a 16-core CPU"; "IVF … probing 64 of 1024 cells … 90–95 % recall"; "Elasticsearch … ANN performance … trails" need sources or measurements.
3. Kusupati et al. "Figure 3" locator needs checking against the paper.
4. The step trace's chips use green (`#4ade80`) as decoration and grey `#555` text on a dark background (low contrast); colours carry no identity across views.
5. Cohere `input_type` uses one model with task prefixes, not separately "optimized" query and document encoders.
6. The page object has no `slug`; the route still resolves, but add it for consistency with other topics.

## Verified clean

- `node scripts/find-jsx-comma-text.mjs`: no findings; the MRL prefix set renders with braces.
- Recomputed correctly: 768 × 4 B = 3,072 B; 100M × 3,072 B = 307 GB; PQ 96 sub-vectors × 1 B = 96 B (32×); 1024 clusters, 64 probed = 6.25 %; FP16 100M × 768 × 2 B = 153.6 GB and graph 100M × 16 × 2 × 4 B = 12.8 GB; 1B × 500 tokens × $0.02/M = $10,000; 1B × 768 × 4 B ≈ 3.07 TB; 1536/64 = 24; L2² = 2 − 2 cos for unit vectors; text-embedding-3-small $0.02/M and -large $0.13/M; pgvector HNSW from 0.5.0; Milvus 2.5 full-text/BM25; MTEB paper (Muennighoff et al., EACL 2023, 8 task types); HNSW arXiv 1603.09320 (TPAMI 2018); MRL arXiv 2205.13147 (NeurIPS 2022).
- No console or page errors; the step trace reaches both ends with nothing outside its card; heatmap and plot fit without sideways scrolling at 390 and 1280 (scrollers are `pre` blocks only); no literal `undefined`/`null`/`NaN`/`Infinity`; raw-TeX scanner clean (the raw notation in finding 11 is plain-text underscores the scanner does not match).
- At 1280 with the normal 16 px font the page, heatmap, plot and step trace are styled. No topic CSS (nothing to brace-check).
- Served chunk `dist-review217/assets/embedding-models-vector-db-BKQUmfBp.js`: no local paths.

Evidence kept in this folder: `recall-latency-plot-collapsed-1280.png` (three ANN curves collapsed into one vertical line on a linear 0–2,800 ms axis).

Scratch: `scratchpad/review/srv5/emb/` (`code/` blocks as rendered, `pass/` 32 px at 1280/390/768, `pass16/` 16 px at 1280/390).
