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

## Corrections

Full rewrite, 10 December 2026, by the topic author (not an independent review). Route id, manifest entry and topic file name unchanged; old section fragments kept as hidden anchors. Design, coverage map and claim ledger: [research.md](research.md). Lesson data are generated from saved programme outputs by [build_lesson_data.py](build_lesson_data.py); practice numbers are recomputed by [practice_check.py](practice_check.py).

### Why a full rewrite (items 1–7)

1. HNSW formula: replaced by the paper's level rule ⌊−ln U·m_L⌋ and P(l ≥ j) = e^{−j/m_L} = M^{−j}, derived in §10 from the exponential distribution; measured layer populations (6,521 / 387 / 30 / 2 / 1) printed beside the expected N/16^j by `ann_scratch.py`; the HNSW lab shows populations for M = 4–12.
2. Memory: one formula, N·b·d + N·4(2M + M/(M−1)), derived in §12 and checked against FAISS (144.2 B/vector measured vs 132.3 B of links + 12 B bookkeeping). 100M × 768: 307.2 GB vectors + 13.2 GB links; PQ 9.6 GB. The Recall@10 "1–5 of 10" error and the "3% of 10M documents" argument are gone; §7 defines ANN recall and says 0.95 means half a result in ten on average; §4 separates model recall from ANN recall.
3. Programmes: ten programmes, all run here with outputs saved verbatim; no block depends on an undefined function; HNSW levels seeded. The brute-force timing claims are replaced by measured FAISS times labelled as one machine's run (flat time linear in N shown in the scaling plot).
4. MRL: the variance-decay toy is gone. `finetune_mrl.py` fine-tunes the local all-MiniLM-L6-v2 with InfoNCE and with the Matryoshka loss on the docstring pairs and measures test recall at 16–384 dimensions for both and for the downloaded model (§5 lab). The unsupported "drops to near-random" and "0.5–1% on MTEB" claims are removed; the paper is cited for its Figure 2 claim only, noting its experiments were on vision and BERT pretraining.
5. Invented figures: the MTEB heatmap, BEIR numbers, "April 2026 leaderboard", recall–latency curves and pgvectorscale claims are removed. §6 describes MTEB, MMTEB, MTEB(eng, v2) and RTEB from their papers/README/blog and names no leader, with the reason. The recall–latency plot is measured by `faiss_bench.py` on a log time axis, labelled synthetic and machine-dependent.
6. Database/model facts: every database statement now cites the page read (Qdrant indexing/optimizer/distributed docs, pgvector v1.0.0 README, FAISS wiki and a local FAISS 1.15.0 run, hnswlib source, DiskANN paper including PQ vectors in memory). Navigability is attributed to Kleinberg via the HNSW paper's background section. BGE-M3, Codestral-embed and vendor tables are removed rather than corrected. Embedding cost recomputed: $1,000 for 100M chunks × 500 tokens at $0.02/M (OpenAI's 62,500 pages per dollar, ~800 tokens per page).
7. Practice: seven exercises, each with a hint and a worked solution; numbers recomputed by practice_check.py; exercise 7 (scratch HNSW deletes) has success criteria rather than a single number.

### Diagram and illustration gaps (1–8)

1. Anatomy drawing (`EvAnatomy`): word pieces → encoder → token-vector grid → mean pooling (CLS alternative noted) → normalise → unit circle with the query and four passages at their measured angles.
2. Contrastive geometry: the temperature lab draws the 4 × 5 similarity matrix (positives on the diagonal, a mined hard negative column) with softmax weights shaded on a labelled scale; τ slider.
3. HNSW lab: 150 seeded points, all layers drawn stacked, greedy path per layer, visited nodes ringed, found/missed neighbours, M and ef controls, live distance count and recall.
4. IVF lab: k-means cells (tinted when probed), centroids, K and cells-probed controls, misses ringed; query moved by click/keys.
5. PQ drawing: 8-number vector → 4 sub-vectors → codes → query tables with looked-up cells outlined → ADC sum vs exact.
6. MRL truncation: measured recall@10 vs dimensions for three models (lab).
7. Filtered search lab: ineligible nodes hollow, eligible links highlighted, component count, post-filter / filter-during / walk-only-eligible / exact readout.
8. Memory budget lab: bars for vectors and links with N, d and storage-format controls.
Added: bi/cross-encoder drawing, metric geometry drawing, scaling plot, recall–latency plot, sharding drawing.

### Minor findings

1. Unsourced scene-setting removed.
2. Unsourced performance figures removed; the ones kept are measured here.
3. MRL locator checked: Figure 2 (linear classification, "as accurate as FF"), not Figure 3.
4. No green; colours follow the inference visual vocabulary (amber query, cyan positive, blue items, rose wrong/hard, violet index structure).
5. Cohere input_type paragraph removed (no vendor survey); prefixes explained generally with E5's "query: "/"passage: ".
6. `slug` added.

### Material findings 8–11

8. Overflow: no display equation scrolls (measured on `.lesson-math-display`); long equations broken into aligned lines.
9. Text below 12 px: all drawing labels are 14 drawing units with narrow compositions that keep ≥ 12 CSS px (measured).
10. Code blocks: every programme shown by file name through RemoteCodeBlock; no `-example-NN` names.
11. Raw notation: symbols typeset with KaTeX; parameter names in code style.

Removed on purpose: vendor-by-vendor product paragraphs and decision tables (not sourceable without vendor hype; scope note asks for features from docs), the step trace and token stream, BEIR/MTEB numbers. Retained after correction: see research.md.

### Author verification (not independent)

- Programmes: all ten run here with Python 3.12.8 (NumPy 2.4.4, FAISS 1.15.0, PyTorch 2.6.0, transformers 5.5.4, sentence-transformers 6.0.0), offline (`HF_HUB_OFFLINE=1`), local all-MiniLM-L6-v2 only; every `.stdout.txt` is the verbatim output of the run in `public/learn-code/embedding-models/`. Lesson data are generated from those outputs by `build_lesson_data.py`, which asserts the lab's cosines round to the printed ones. Timing-dependent outputs (`faiss_bench.py`) and CPU training (`finetune_mrl.py`) are described as varying; the text notes that recall@1 for the same model differs between batching routes (0.269 vs 0.278) and why.
- Browser (build `dist-fix-embeddings`, port 7172, Edge with real default fonts): 390/32, 768/32, 1280/16 with full lab sweeps (every slider value, every K × probes, every M × ef, filter shares and six query positions, every memory state); 390/16 and 1280/32 static. Results: page overflow 0, no display maths scrolls (measured on `.lesson-math-display`), no inline-code break inside a name, no raw TeX, no undefined/NaN, no process words, no console errors, 0 SVG label issues (overlap, outside, strokes or fills through labels) in any swept state, smallest drawing label 13.4 px, control-to-changed-element gaps under one screen (largest 636 px at 390/32). The closure label checker (`closure/tsne/labelcheck.cjs`, pointed at port 7172) reports 0 issues at 390, 768 and 1280. Evidence: `evidence/` (reports, four screenshots, the check script).
- Practice leak check (`leak_check.py`) against the body, every swept lab readout and drawing label, and all programme sources and outputs: no answer or setup phrase appears. Two numeric coincidences remain with unrelated quantities and were left: 0.127 (one softmax cell of the temperature lab at another τ, not a loss) and 67% (an IVF scan share).
- Practice numbers recomputed by `practice_check.py`.
- Not done: independent review; screen-reader pass; keyboard walk of every control beyond the automated sweeps (drawings with a movable query are focusable and respond to arrow keys).
- Shared-file note for the coordinator: none needed; the lesson imports only `lesson-flow.css` and `LessonFlow.jsx` unchanged.

## Closure (round 1, 10 December 2026)

Independent closure reviewer. Server http://localhost:4796, dist `dist-review250` (build started 19:00:54). Every topic source listed in the ledger proposal was last modified between 04:52 and 11:46 on 10 December, before the build start. Judged as a full rewrite against the current skill and every finding above.

**Verdict: not accepted — two blocking defects.** Everything else in the review's findings, diagram gaps and minors is closed; the remaining items below are minor.

### Blocking

1. **Anatomy drawing (`EvAnatomy`, §1): the encoder's tick lines run through the label "15 token vectors × 384"** at every width and font size checked (390/32, 768/32, 1280/32, 390/16, 1280/16; 3–4 stroke hits per pass with `closure/tsne/labelcheck.cjs`'s check, and visible in `out-1280-p16/d00-embedding-anatomy.png`). Required: move the label out of the tick band (for example below the columns or beside the bracket) or stop the ticks above it, then re-run the label check.
2. **Practice 5 worked solution is wrong about the rebuild.** It says float16 + M = 16 "leaves space for a second index during a rebuild, which needs both in memory at once"; two such indexes need 2 × 107.7 = 215.4 GB, more than the 200 GB the task allows. Required: drop the claim or correct it (for example: a rebuild of the float16 index needs about 215 GB, so it must happen on another machine or segment by segment; int8 at 56.5 GB would leave room).

### Minor (do not block)

1. §5 Matryoshka loss: the display sums over `m` but the prose then defines 𝓜 as "a set of sizes" that appears in no equation; write the sum as m ∈ 𝓜.
2. §5 says the MRL paper's experiments are "on images and BERT pretraining"; the paper also trains ALIGN (image–text contrastive, ViT-B/16 + BERT), the setting closest to embedding retrieval (paper §4, read in the arXiv PDF). Add it.
3. §12 "at 1 billion compressed vectors they [the links] become the larger term": links (132 B/vector at M = 16) exceed 96-byte codes at every N, including the 100M example just given (13.2 GB vs 9.6 GB). Say it per vector.
4. Filter lab: "Filter during the search" reports 160 and 162 distances at 10% and 5% eligible, more than the 150 points, because upper-layer and layer-0 computations are summed and entry points recounted per layer; the prose says the count "climbs toward the whole collection". Either count distinct points or say why it can exceed N.
5. IVF and filter labs have no narrow composition: at 390 px the 720 × 236 drawing renders about 350 × 115 px, dots about 1.7 px in radius and the rose "missed" rings about 3 px. No labels, so the 12 px rule does not apply, but a taller narrow layout would make the lab readable on a phone.
6. Both "Loss Functions" links use `?module=deep-learning`; the curriculum module id is `deep-learning-fundamentals`. The reader falls back to the topic's first step, so the link works, but use the real id.
7. Splits: exact duplicate queries and passages are removed and no top-level module is shared, but a few near-paraphrases cross splits (test `unittest/async_case.py enterAsyncContext` vs train `contextlib.py enter_async_context`: query cosine 0.962, passage 0.821; val `bz2.open` vs train `gzip.open`: 0.954 / 0.915; at most 2 per split above 0.9). This is within the lesson's own stated noise (one test query = 0.3 points), but data-provenance.md's "No module, query or passage is in two splits" should say "no identical query or passage" and mention near-paraphrases.
8. §2 "most indexes offer inner product and Euclidean distance only": true of FAISS, not of most vector databases (Qdrant and pgvector offer cosine); the paragraph's last sentence itself mentions "the index's cosine metric". Say "index libraries such as FAISS".
9. §11 DiskANN "each step of the walk reads one node from disk": DiskANN's beam search reads a beam of W nodes per round. Minor wording.
10. Recall–latency caption: "a structure similar to text embeddings" for the synthetic data is unsupported; drop or say what was matched.
11. Shared component, not this lesson's code: at 390 px with a 32 px font the RemoteCodeBlock title and download names break inside file names ("build_corpus.py.stdout.tx|t", "embed_corpus.py.s|tdout.txt"). Record for the shared code-block follow-up.

### Practice-leak judgement (the author's two coincidences and three more)

All seven practices recomputed (`practice_check.py` rerun, plus my own arithmetic): every printed answer is right except the rebuild claim above (P1 0.868 / 67% / 0.127; P2 0.99 vs 0.68; P4 125,000 / 5,208 / 217 / 9 / 0.38, 196.2 B, 0.59 GB, 288 B; P5 260.1 / 132.3 B, 215.2 / 107.7 / 56.5 GB, $700; P6 40% / 0.25%). Leak check over the closed-page text (solutions removed), all drawing labels and readouts across 1,240 swept lab states at each of three widths, and all programme sources and outputs: the matches are 0.127 (a softmax-weight cell of the temperature lab at τ = 0.2 and 0.5), 67% and 40% (IVF lab scan shares), 132.3 (memory lab's links at 1 billion vectors, in GB; the same per-vector figure is taught in §10/§12 and the hint gives the formula) and 2.2 (memory lab total in GB, a setup value of P2). Each is an unrelated quantity in a different unit or context and none hands over a solution step. Judged not leaks; no change required.

### Checked

- **Sources (WebFetch, 10 December 2026):** HNSW arXiv 1603.09320 v4 PDF (Alg. 1 line 4 `l ← ⌊−ln(unif(0..1))·mL⌋`; §4.1 "simple choice for the optimal mL is 1/ln(M)" and Mmax0 = 2M; Alg. 4 line 11 "e is closer to q compared to any element from R"; Kleinberg in §2) — the lesson's level rule, P(l ≥ j) = e^(−j/mL) = M^(−j), the 1/(M − 1) mean extra layers and the heuristic are correct. MRL arXiv 2205.13147 PDF (§3 weighted sum with c_m = 1; Figure 2 caption "as accurate as the independently trained FF models"; Figure 3 is 1-NN). E5 and GTE abstracts, MMTEB abstract (500+ tasks, 250+ languages, zero-shot English set keeping a similar ranking, ICLR), RTEB blog (1 Oct 2025, beta, open + private, NDCG@10, open–private gap as overfitting signal), OpenAI embeddings guide (1,536/3,072, `dimensions`, normalise after manual shortening, 62,500 pages/$ at ~800 tokens), Qdrant indexing (`full_scan_threshold` in KB, planner switches to full scan below it, extra edges per indexed payload value, "starts to fall apart"), optimizer (deletes marked, vacuum by `deleted_threshold`), distributed deployment (fan-out and merge, `shard_key`, replication_factor 1), pgvector README v1.0.0 (m 16, ef_construction 64, ef_search 40, filtering advice, "pgvector 1.0 enables iterative index scans by default for HNSW"), FAISS wiki special operations (`remove_ids` on IndexFlat, IndexIVFFlat, IDMap; HNSW not listed; FAISS 1.15.0 run here raises "not implemented"), hnswlib hnswalg.h (results admit only allowed ids, stop when `top_candidates.size() == ef`; `markDelete` "does NOT really change the current graph"), DiskANN NeurIPS 2019 abstract (1B SIFT, 64 GB, >5000 QPS, <3 ms mean, 95%+ 1-recall@1). PQ/ADC against Jégou et al. as stated (only the stored side quantised). InfoNCE gradient ∂ℓ_i/∂s_ij = (p_ij − [j = i])/τ derived by hand; correct.
- **Programmes rerun offline** (HF_HUB_OFFLINE=1, TRANSFORMERS_OFFLINE=1; Python 3.12.8, NumPy 2.4.4, FAISS 1.15.0, torch 2.6.0, transformers 5.5.4, sentence-transformers 6.0.0; all-MiniLM-L6-v2 from the local cache, nothing downloaded) in a scratch copy: `similarity`, `infonce_numpy`, `ann_scratch`, `filtered_search`, `updates_deletes`, `memory_sizing`, `build_corpus`, `embed_corpus` stdout **byte-identical**; rebuilt `stdlib_docs.json` and `vectors.npz` byte-identical. `faiss_bench`: every recall and memory figure identical, times differ (e.g. flat 18.5 vs 24.5 ms at 100k; build 18 vs 29 s), `ann_bench.json` identical apart from timing fields; the variation is labelled in the README, both captions and the prose ("In this run"), and every ordering the text draws from it holds in my run. `finetune_mrl.py` (CPU, 4 threads, 28 minutes) stdout and `truncation.json` **byte-identical** to the saved ones, so the README's "not bit-for-bit repeatable" caution is conservative on this machine.
- **Generated data:** `build_lesson_data.py` run into scratch reproduces `src/learn/data/embedding-vector-db-data.js` byte for byte (its assertion that the lab cosines round to `infonce_numpy.py`'s printed values passes).
- **Lab models vs text:** the JS models (seeded 150 points) run in Node give exactly the prose's IVF opening (2 / 4 / 5 of 5 found scanning 21 / 37 / 57 points), filter opening (30%: 39 eligible, 16 pieces, search-then-filter 0 of 5, filter-during 100%, walk-only 20%), PQ toy (codes 0, 1, 0, 0; ADC 0.677 vs exact 0.690) and temperature-lab values identical to `infonce_numpy.py` (τ = 1: 1.422; 0.1: 0.482; 0.05: 0.283). JS HNSW and `ann_scratch.py`'s HNSW implement the same level rule, best-first search and heuristic; on a 25 × 15 query grid × M 4–12 × ef {5, 40}, 98.7% of states find all 5 neighbours ("mostly finds all five" holds). Every number quoted in §§1–12 checked against the saved outputs.
- **Split hygiene:** no top-level module in two splits; queries/passages unique across splits; epoch chosen on validation, test used once; ANN experiments use val+test queries only for index-vs-exact recall (no tuning). Near-paraphrases: minor 7.
- **Browser** (Edge, real profiles with 32 px and 16 px default fonts; direct loads): 390/32, 768/32, 1280/32, 390/16, 1280/16 static passes; full lab sweeps at 390/32, 768/32 and 1280/16 (1,240 states each: every τ, every truncation, every K × probes and every M × ef at the default query plus four moved query positions, every filter share at five positions, every N × d × format). Page overflow 0; 0 of 8 `.lesson-math-display` scroll; no topic scrollers (pre blocks only at 768/1280); 0 inline-code breaks inside identifiers; no raw TeX, `^`, braces, undefined/NaN/null/Infinity, control bytes or KaTeX damage; no JSX run-ons (`find-jsx-comma-text` clean, source and rendered scans clean); no process words in learner text (only "authors" of E5 and "new node/model" in plain meaning); no console errors. Label check across all swept states: 0 issues except the anatomy label (blocking 1). Smallest drawing label 13.6 px at 390, 13.4 at 768/32, 14 at 1280/16. Control gaps (control to nearest edge of drawing and readout, every state): largest 636 px at 390/32, 447 at 768/32, 402 at 1280/32 — all under one screen. Tables become cards; CSS braces balanced (`embedding-vector-db.css` 37/37, `lesson-flow.css` 31/31). Encoder caption's "Left (upper on a phone)" matches the layout (stacked only in the narrow composition).
- **Ledger proposal:** all 33 raw-byte SHA-256 hashes recomputed and match.

Evidence: `scratchpad/closure/emb250/` (`check.cjs`, `text.cjs`, `models.mjs`, `hnswgrid.mjs`, `out-*/report.json`, `out-*/labtexts.json`, drawing screenshots, `run/` rerun outputs, `hnsw.txt` and `mrl.txt` extracted from the papers).

## Corrections (closure round 1)

Blocking:
1. Anatomy drawing: the encoder ticks now end 20 drawing units above the "15 token vectors × 384" label (ticks `encY+40…46`, label baseline `colTop−6`); the label check was rerun at 390, 768 and 1280 (results below).
2. Practice 5 solution: corrected. A rebuild holding two float16 copies needs 2 × 107.7 = 215.4 GB, over the 200 GB budget, so it must run on another machine or one segment at a time; int8 at 56.5 GB leaves room for two copies.

Minor:
1. Matryoshka display now sums over m ∈ 𝓜.
2. §5 now names ALIGN (ViT-B/16 image encoder with a BERT text encoder, image–text contrastive) as the MRL paper's setting closest to retrieval.
3. §12 now says the links are the larger term per vector at any N once vectors are compressed (132 B vs a 96-byte PQ code; 13.2 GB vs 9.6 GB at 100 million).
4. Filter lab readout says "distance computations (every layer counts, so the total can pass 150)".
5. IVF and filter labs have a 360-unit narrow composition with slightly larger dots and a finer cell tint, so dots render at about 4 px radius at 390 instead of 1.7 px.
6. Both Loss Functions links use `module=deep-learning-fundamentals`.
7. data-provenance.md: "no identical query or passage" in two splits, with the near-paraphrase examples (enterAsyncContext / enter_async_context, bz2.open / gzip.open; at most two per split above cosine 0.9).
8. §2: "index libraries such as FAISS offer only inner product and Euclidean distance … vector databases such as Qdrant and pgvector also offer a cosine metric".
9. §11: DiskANN "each round of its beam search reads a small beam of nodes from disk".
10. Recall–latency caption: the unsupported "similar to text embeddings" is replaced by what the generator does (clustered points in 32 hidden dimensions mapped into 384 by a fixed random matrix).
11. Shared RemoteCodeBlock file-name breaks at 390/32: not this lesson's code; left for the shared code-block follow-up.

Re-verified on a fresh build (`dist-fix-embeddings`, port 7172): `closure/tsne/labelcheck.cjs` at 390, 768 and 1280 reports 0 issues on the 17 page drawings and every lab state it drives; the full lab sweep at 390/32 (all slider values, query positions, memory states) has 0 label issues, page overflow 0, no scrolling display maths (the Matryoshka display with m ∈ 𝓜 included), no inline-code breaks, no raw notation or process words, no console errors; static passes at 768/32, 1280/16, 390/16 and 1280/32 are clean; control gaps unchanged (largest 636 px at 390/32). `ledger-row-proposal.json` re-hashed.

## Closure recheck (round 2, 10 December 2026)

Server http://localhost:4796, dist `dist-review255` (build started 19:58:29). All 33 files in `ledger-row-proposal.json` were recomputed from their raw bytes and match. None was modified after the build start.

**Verdict: ACCEPT.**

Blocking items from round 1:
1. **Anatomy label: closed.** The encoder ticks now stop above "15 token vectors × 384". I checked this by eye at 1280/16 and 768/32 (`r2-anat.png`). The label check reports 0 stroke hits on this drawing at 390/32, 390/16, 768/32, 1280/32 and 1280/16.
2. **Practice 5: closed.** The solution now says a rebuild holding two float16 copies needs 2 × 107.7 = 215.4 GB, over the 200 GB budget, so it must run elsewhere or one segment at a time. Recomputed: 2 × 2,692.3 B × 4 × 10⁷ = 215.4 GB. Two int8 copies take 113.0 GB, so "int8 would leave room for two copies" is right.

Minors 1–10, each checked in the source and on the rendered page:
- **1 (Matryoshka display): closed.** It sums over m ∈ 𝓜 and does not scroll.
- **2 (ALIGN): closed.** It is named, with the paper's encoders.
- **3 (§12 links): closed.** The text now compares per vector at any N: 132 B against 96 B, and 13.2 GB against 9.6 GB.
- **4 (filter readout): closed.** It explains that every layer counts, so the total can pass 150.
- **5 (narrow IVF and filter labs): closed.** Both now switch to a 360 × 136 layout at 390 px with either font. Dots render at about 4 px. I looked at both labs at 390/32 and 390/16 (`r2-narrow.png`). Clicking moves the query mark exactly to the clicked pixel in both labs.
- **6 (Loss Functions links): closed.** They use `module=deep-learning-fundamentals`.
- **7 (data provenance): closed.** The wording now says "no identical query or passage" and gives the near-paraphrase examples.
- **8 (§2 metrics): closed.** It distinguishes FAISS from Qdrant and pgvector.
- **9 (DiskANN): closed.** It now describes a beam of nodes read per round.
- **10 (recall–latency caption): closed.** It describes the generator as it is in `faiss_bench.py`: clustered points in 32 hidden dimensions mapped into 384 by a fixed random matrix.
- **11 (shared RemoteCodeBlock file names breaking at 390/32): still open.** It remains a shared code-block follow-up and does not block this lesson.

Regressions:
- **Static passes** at 390/32, 390/16, 768/32, 1280/32 and 1280/16, each on a direct load:
  - page overflow 0;
  - 0 of 8 maths displays scroll;
  - no topic element scrolls sideways;
  - 0 breaks inside inline-code identifiers;
  - no mid-word splits except at hyphens and in the shared file-name headers;
  - no raw TeX or literal undefined/NaN outside programme code;
  - no process words;
  - no console errors;
  - 0 drawing-label issues;
  - smallest drawing label 13.4–14.8 px.
- **Full lab sweeps** at 390/32 and 390/16, 1,240 states each, covering every slider value and choice and five query positions for the IVF, HNSW and filter labs: 0 label issues and no page overflow. The largest control-to-changed-element gap is 636 px at 390/32, under one screen.
- **Leak check** over the swept lab texts: only the round-1 coincidences remain (0.127, 67%, 40%, 132.3), all judged not leaks. No new numbers from practice 5 (215.4, 56.5) appear in any lab state.

Evidence: `scratchpad/closure/emb250/` (`check2.cjs`, `click.cjs`, `r2-*/report.json`, `r2-*/labtexts.json`, `r2-anat.png`, `r2-narrow.png`).
