# Vector Databases — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/vector-databases.jsx` (2026-09-28 10:53);
- `src/learn/components/lesson-labs/VectorDatabaseLabs.jsx` (2026-09-28 11:13), `vector-database-labs.css`, `src/learn/data/vector-database-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-elements.css`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27);
- `public/learn-code/vector-databases/vector_retrieval.py`; `public/learn-code/data-processing-loading/iris.csv`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, content and implementation complete 2026-09-28 (record `docs/teaching/core-frameworks/vector-databases/design.md`), plus the shared presentation reviews of 2026-10-22 and 2026-11-27; `nextAction` "None for this completed module request". The record folder holds only the 2026-09-28 design, author/native receipts and independent review; no unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.** Two framed `.neural-lab` cards with fixed-px titles, eyebrows, tables and 13 px SVG labels; the retrieval "figure" is a bordered numbered list of text; the two `kind="output"` blocks are hand-written calculations, not programme output. The two coordinate maps are real drawings and the retrieval arithmetic is correct, so the rework is mostly presentation plus missing drawings for records, HNSW and fusion.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, Faiss 1.15.0; nothing installed), run copy in `scratchpad/review/cf1114/run/vdb/`:
- `vector_retrieval.py`: cannot run here (`ModuleNotFoundError: qdrant_client`).
- Partial rerun with only the Qdrant import stubbed (`scratchpad/review/cf1114/run/partial.py`, output `partial.out`): the scratch `exact_topk`, coarse lists, RRF and the Faiss IVFFlat experiment run unchanged. Faiss recall@5 is 0.9733 / 1.0 / 1.0 for 1 / 2 / 3 probes on 30 held-out queries, matching §5 and the receipt; the fixture prefilter gives [F, A]; RRF gives C, B, A, D. The Qdrant parity and deletion parts did not run.
- Displayed "outputs": `retrieval_geometry.txt` and `rank_fusion_example.txt` are `kind="output"` blocks that no programme prints. Both are hand-written (finding 4). Their numbers are correct.

Evidence: `scratchpad/review/cf1114/vdb/` (capture, scan16, ctrlnear, ctrldiffg, textclip, minfont, labelcheck, selects, sweep, probe). Screenshots in this folder: `metric-map-gridlines-through-labels-390-32px.png`, `contract-text-list-768-32px.png`.

## Material findings

1. [E] Lines run through the record labels on both maps at every width. Each record letter is centred on its point's x, so the vertical grid line at that x crosses it (A, C, F on the metric map; D, E, F on the candidate map); the amber winner line from q = (1, 1) to A = (1, 0) runs straight through "A" (labelcheck-fill: 8 strokes through labels on the default page and 139 / 65 hits across the 36 / 31 swept lab states, at both 390 and 1280 px; `metric-map-gridlines-through-labels-390-32px.png`). Fix: offset labels to the upper right of each point with a dark halo, keep winner lines and grid lines clear of labels, and re-run the label sweep over every query position.
2. [D] Practice 3 is answered in §4 and Practice 2's conclusion in §2. §4: "An exact index can retrieve irrelevant passages perfectly when embeddings encode the wrong similarity. Use judged queries … and an exact vector oracle to isolate approximation error" is Practice 3's solution ("Inspect exact retrieval on the same judged queries … Report both metrics"). §2: "Oversampling reduces this failure but cannot guarantee k eligible records for arbitrary selectivity" answers Practice 2's question ("a fixed oversampling factor alone is not a guarantee"). Fix: give Practice 3 a different diagnosis (e.g. recall high on unfiltered queries but low on a selective tenant filter) and Practice 2 a quantitative variant (given selectivity 2% and k = 3, what fetch depth is needed for a stated probability), or move the body statements after the practice.
3. [C] The basic object is never drawn. `RetrievalContractFigure` (§1) is a bordered numbered list ("1. Source — Record ID + original content + version …", `contract-text-list-768-32px.png`). A point (ID, vector, payload), a collection with its dimension and metric, the index beside it, and the path from source document through encoder to stored point are prose only; HNSW (§3) and reciprocal rank fusion (§6) have no picture. Fix: diagram gaps 1–3.
4. [D/E] Hand-written calculations are presented as programme output. §2 `retrieval_geometry.txt` and §6 `rank_fusion_example.txt` use `kind="output"` but no programme prints them (`vector_retrieval.py` prints one JSON summary), and both scroll sideways at 390 px (542 px and 589 px in 348). The real programme's stdout is not shown. Fix: render the calculations as display math or a small table in the prose; show the programme's actual JSON stdout under it.
5. [C/E] Lab reading flow. Both labs are framed cards (11 px eyebrow, 21 px title, 14 px tables); the metric lab puts five controls above the map, its result table scrolls sideways at 390 px (360 px in 324) and cuts the Score column. At 390 px three controls are more than one screen from the drawing (ctrlnear: metric lab "Query x" slider 873 px and reset 1,196 px; candidate lab reset 1,716 px below the list and summary panels). Fix: unframed labs, controls in one row directly under each map, a stacked score list.
6. [B] Author/process language: "The two live maps are constructed counterexamples" (opening), "Its data provenance is retained with the earlier lesson" (§5), "On the recorded CPU run with qdrant-client 1.19.1 and Faiss 1.15.1" (§5), "reviewed September 2026" and "this lesson does not claim to implement the complete graph algorithm" (sources). Fix: describe the subject ("When `vector_retrieval.py` runs with qdrant-client 1.19.1 …", "HNSW paper: layered graph construction and search").

## Diagram and illustration gaps

1. Point, collection and index (§1) — currently a numbered text list. Proposed drawing: a source passage (doc ID, version, page) → encoder box (name, revision) → stored point drawn as a card with three parts (ID, a 4-cell vector strip, payload tags `access: public`, `version: v3`); several points inside a collection outline labelled "dim 4 · cosine"; an index structure beside it pointing to the same IDs; a query vector entering, the filter gate, and ranked IDs leading back to the source passages.
2. HNSW (§3) — currently a table row and prose. Proposed drawing: three stacked layers of the same points with sparse long links on top and dense short links at the bottom; a query's greedy path descending layer by layer, the final candidate frontier (ef) outlined, and a missed true neighbour drawn outside it.
3. Reciprocal rank fusion (§6) — currently a hand-written text block. Proposed drawing: the lexical list (A, B, C) and vector list (C, B, D) as two ranked columns, lines joining the same document across lists, each contribution 1/(60 + r) written on its line, and the fused column C, B, A, D with summed scores.

## Minor findings

1. §5 says the 30 filtered score lists matched "within 6.6×10⁻⁸"; the receipt records 6.50×10⁻⁸ (`qdrant_max_cosine_score_error` 6.5016e-08). State 6.5×10⁻⁸ or "below 10⁻⁷".
2. The candidate map's legend says "Filled circle = candidate; hollow = excluded"; in that lab hollow means "in a list that was not searched", not an access exclusion. Use a per-lab legend.
3. The zero-query cosine state prints "undefined" in every score cell (`formatNeural`); show "—" with the reason once.
4. In the candidate map the centroid label "L0" sits beside D (0, 1) and reads as D's label at 390 px; move centroid labels below their squares.

## Verified clean

- Coverage: all six blueprint outcomes are taught (distance conventions; bounded filtered exact top-k; IVF/HNSW candidate trade-offs; Faiss IVF recall against an exact oracle; Qdrant create/filter/query/delete; relevance vs ANN fidelity vs operations).
- Numbers recomputed with Python -B: q·A = 1, q·B = 5, cos = 0.7071 and 0.8575, ‖q−A‖² = 1, ‖q−B‖² = 9; initial cosine ranking D, F, B, then A/C/E tied at 0.7071, so filtered F, A and post-filtered F; IVF lists L0 {A, D}, L1 {B, C}, L2 {E, F}, probe 1 → B, C (recall 1/2), probe 2 → B, A; RRF scores 0.01639, 0.03226, 0.03227, 0.01587; Practice 1 (dot 3 vs 1, cosine 1 vs 3/√10, L2 0 vs 5).
- No practice answer is reachable in a lab: the maps' fixed records cannot reproduce Practice 1's B = (3, 1).
- `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no hits; JSX and rendered run-on scans: no hits ("2−2cosine" is the formula).
- No raw `_`, `^` or TeX; no page overflow and no console errors at 390, 768 or 1280 px; no select option clipped.
- All four practice solutions were opened and read; they are correct.

## Corrections

Fixer, 2026-12-02. The lesson was rebuilt as an unframed reading flow, modelled on computer-vision-libraries (vision-reading-flow), data-annotation-labeling, training-acceleration, dbscan and bias–variance.

Files:
- Rewritten: `src/learn/data/topics/vector-databases.jsx` and `src/learn/components/lesson-labs/VectorDatabaseLabs.jsx` (the labs file no longer exports `RetrievalContractFigure`; nothing else imported it).
- Added: `src/learn/components/lesson-labs/vector-databases/{VdbShared.jsx, VdbFigures.jsx, vdb-reader.css}`. `VdbShared.jsx` is the vision-reading-flow primitive set (measured-width canvas, haloed labels, slider/choice controls, wrap-then-cards table) plus an order-robust label placer (`placeLabels`) that puts each label where no grid line, result line, mark, frame edge or other label meets it.
- Extended: `src/learn/data/vector-database-models.js`. Existing exports are kept; `rankVectors` now treats scores within 1e-12 as ties (A, C and E tie exactly at 1/√2 in exact arithmetic, and float round-off could otherwise reorder them). Appended: the §1 example points and query, the §3 ten-node layered graph with a standard layer search (`hnswSearch`), and `reciprocalRankFusion`.
- Deleted: `src/learn/components/lesson-labs/vector-database-labs.css` (only this lesson imported it).
- The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-*.css` or `LessonTable`. No shared file was edited.
- Programme: `public/learn-code/vector-databases/vector_retrieval.py` is untouched (SHA-256 `ce90958b…40915`, equal to the stored pin; the file is LF on disk). It needs qdrant-client, which is not installed here, so it was neither edited nor rerun.

Checks ran on a production build (`dist-fix-vdb`, port 7051) in an Edge profile with a 32 px default font (computed `html` 32 px at 390, 768 and 1280). Evidence in this folder:
- `lesson-check.cjs` with `lesson-check.json` (also holds the summaries of the independent `labelcheck.cjs` and `labelcheck-fill.cjs` runs);
- `numbers-check.py` with `numbers-check.out.txt` (every number the lesson states, recomputed with Python -B and NumPy);
- screenshots `fix-record-figure-1280-32px.png`, `fix-hnsw-figure-390-32px.png`, `fix-metric-lab-390-32px.png`, `fix-rank-fusion-768-32px.png`.

### Material findings

1. **Lines through record labels (E).** Both maps are one `CoordinateMap` drawing laid out in CSS pixels. Labels sit beside their points (diagonal first, then sides, then further out), with a dark halo, wherever no grid line, frame edge, returned-result line, point, centroid, query diamond or other label meets them; placement is recomputed for every query position. Results:
   - Default page: 0 issues at 390, 768 and 1280 in `lesson-check` (sampled stroke-through-label, fill-over-label, overlap, outside, under 12 px) and in the independent `labelcheck` and `labelcheck-fill` (142 labels in 14 SVGs at 390).
   - Every reachable lab state: the metric lab's 15,606 states (6 geometry × access choices × 51 × 51 slider steps) and the candidate lab's 7,803 states (3 probe choices × 51 × 51) were each checked in the browser at 390, 768 and 1280 with an analytic label check (every line segment, mark and label box): 0 issues. The full sampled check on a grid of 54 and 27 states per width and the independent labelcheck/labelcheck-fill lab drives (125 and 122–123 states) also found 0.
2. **Practices 2 and 3 answered in the body (D).**
   - Practice 2 is now quantitative with a new context: a support-ticket index, one tenant with 2% of tickets, k = 3, post-filtering the global top n. Answers: P(at least 3 in 150) ≈ 0.579; the smallest n reaching 0.99 is 418 (0.9901; 417 gives 0.98999); the remaining 1% and the independence assumption explain why filtering inside the search is the repair. The §2 oversampling sentence no longer states the conclusion; it says the loss becomes rarer and that the needed depth depends on selectivity.
   - Practice 3 is a prediction from numbers: exact precision@5 = 0.31, HNSW (ef = 64) 0.29 with recall@5 = 0.96; raising ef can at best converge to 0.31, so the next experiment belongs upstream of the index. §4 now defines task relevance against human judgments without naming the diagnostic procedure.
   - The leak check (body text, SVG text and aria labels with the practice removed) finds no setup or answer strings for any task. Its only hit, "0.29" for task 3, is the HNSW figure's squared distance "a 20.29"; it is unrelated to the task.
3. **Basic object never drawn (C).** See diagram gaps 1–3; the §1 numbered text list is gone.
4. **Hand-written calculations shown as programme output (D/E).**
   - `retrieval_geometry.txt` is replaced by worked prose (dot products, lengths, cosines and squared distances written out) and a small table, "Two records scored three ways for q = (1, 1)", that wraps and becomes cards at narrow widths.
   - `rank_fusion_example.txt` is replaced by the §6 fusion drawing (gap 3) and a prose calculation.
   - The programme's real stdout is now shown as `vector_retrieval-output.txt`, introduced by "Run on a CPU with Python 3.12.14, NumPy 2.3.5, qdrant-client 1.19.1 and Faiss 1.15.1, the programme printed:". The block is `json.dumps(result, indent=2)` of the result stored in `docs/teaching/core-frameworks/vector-databases/native-evidence.json`, which is exactly what the programme's `__main__` prints for that result. The versions come from that receipt (Python, NumPy) and the 2026-09-28 design record (qdrant-client, Faiss). A source comment in the topic file says the same. Not reproduced here: the reviewer's partial local rerun (Faiss 1.15.0, Qdrant stubbed) matched the Faiss recalls and the prefilter result, and the Qdrant parts did not run.
   - The output key `boundary_fixture_prefilter` is the programme's own key; the prose explains it as the six-point map of section 2. The programme was not edited (it cannot run here).
5. **Lab reading flow (C/E).** Both labs use the shared inline `Investigation` wrapper (no frame, eyebrow or visible title) with the question as a lead sentence in the prose before each. Each reads key → map → controls → readout → table.
   - The metric lab drops the `k` control (fixed at 2) and replaces the selects with button choices; the score table wraps, then becomes labelled cards (cards at 390, 0 px overflow at every width).
   - Control distance, measured by operating each control and diffing every drawing's markup: largest 707 px at 390 (metric lab, "All six"; screen 844), 458 px at 768 and 1280. Drawing-to-controls gap 19 px for both labs at every width.
   - No page overflow (scrollWidth = clientWidth at 390, 768, 1280), no clipped words, no console errors, no selects left.
6. **Author/process language (B).** "The two live maps are constructed counterexamples" → "The maps use six made-up points so that every score can be checked by hand"; "Its data provenance is retained with the earlier lesson" → "its data provenance describes where the measurements come from"; "On the recorded CPU run …" → the environment sentence of finding 4; "reviewed September 2026" deleted; the HNSW source now reads "layered graph construction and greedy search with a candidate frontier". Also changed: "The new work is" → "What this lesson adds is"; "original text/evidence" → "source"; "earlier ID" → "alphabetically first ID"; "owns", "preserve(s)", "new version", "recorded from the actual API". A scan of the rendered prose for new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture, owner, author, preset, constructed, counterexample, recorded and reviewed finds only "own environment", "own three centroids" and "filtered workloads", which are ordinary uses.

### Diagram gaps

1. **Point, collection and index (§1).** `RecordPathFigure`, from the top: the source passage (doc-17 · version v3 · page 4) → "encoder v2: 4 numbers" → the collection "papers" (dim 4 · cosine) holding three points, each drawn as an ID cell, a four-cell vector strip and its payload line (17-4 traced in white; 22-1 restricted, dashed rose) → an index box that links the same three IDs (beside the collection when wide, below it when narrow) → the query strip → "score with the index" (22-1 0.994, 17-4 0.989, 17-5 0.985, computed from the vectors) → 22-1 removed as restricted → "eligible only, top 2" (17-4, 17-5) → "fetch the source by ID" (doc-17 v3 · pages 4 and 5). Prose walks through it after the figure.
2. **HNSW (§3).** `HnswFigure`: the same ten nodes drawn as layer 2 (a, g), layer 1 (a, c, h, g) and layer 0 (all ten; two-nearest-neighbour links plus one long link b–f), with q = (5, 1) in every layer. Everything is computed by `hnswSearch`: the search stays at a in layer 2 (20.29 vs g 21.2), moves a → c in layer 1, and with ef = 2 keeps the frontier {d, c} in layer 0, outlined in dashed amber; t, the true nearest (0.64), is ringed in rose and never visited. The prose adds that ef = 3 follows b–f and returns t, d, f (checked in `numbers-check.py` with an independent heap implementation).
3. **Reciprocal rank fusion (§6).** `RankFusionFigure`: lexical A, B, C and vector C, B, D as ranked columns with 1/(60 + r) beside each position, lines joining B–B and C–C, and the fused list C (1/63 + 1/61 ≈ 0.03227), B (≈ 0.03226), A (≈ 0.01639), D (≈ 0.01587).

All drawings scale their labels with the reader's font: the smallest drawing label is 14.6 px at 390/32 px and 24 px at 768 and 1280.

### Minor findings

1. **6.6×10⁻⁸.** Now "to within 6.5×10⁻⁸", matching the receipt's 6.501637273004235e-08, with the run's environment stated.
2. **Shared legend.** Each lab has its own key: the metric lab says "excluded by the access filter"; the candidate lab says "record in a list not searched" and shows searched and unsearched centroids.
3. **"undefined" cells.** The zero-query cosine state leaves the score cells as "—" and states the reason once in the readout ("Cosine has no value at q = (0, 0): the zero vector has no direction"). The literal-word scan finds no undefined, NaN, Infinity or null in any of the 23,409 swept states.
4. **L0 read as D's label.** Centroid labels prefer the spots below their squares and are placed by the same collision-free placer; in the default state L0 sits below-right of its square, away from D.

### Still open

- `scripts/verify-core-frameworks-interactions.cjs` (a historical verifier) still looks for `[data-lab="vector-metric-filter"]`, the "Lists probed" number field and the old readout text. The labs now render through the shared `Investigation` wrapper (`data-investigation`), as in the other closed Core frameworks lessons whose entries in that script are also out of date. Not edited: it is outside this topic's files.
- The programme cannot run here (qdrant-client missing), so its output is shown from the stored receipt with that run's environment, not from a fresh run.

## Closure

Independent closure reviewer, 2026-12-02/03. **Verdict: ACCEPT.** Every material finding and diagram gap is closed. Four minor items remain (below); none blocks closure.

Build: `dist-review81` on http://localhost:4794, build started 23:36:28. Every topic source is older:

- topic 22:45:01;
- labs 22:35:21;
- `VdbFigures.jsx` and `VdbShared.jsx` 23:12:27;
- models 22:10:14;
- programme 2026-09-28.

The served `vector_retrieval.py` and `data-provenance.md` hash-match the working tree. Checks used an Edge persistent profile with a 32 px default font (computed `html` 32 px).

Evidence is in `scratchpad/closure/vdb/`:

- `sweep.cjs` with `sweep-{390,768,1280}-labs.json`;
- `vdb_numbers.py` and its `.out.txt`;
- `recon.py` and its `.out.txt`;
- `centroid_ties.py` and its `.out.txt`;
- `textscan.py` and its `.out.txt`;
- `run/` (the stubbed rerun) and `stub/`;
- `shot-*.png` and `detail-points-390.png`.

What was checked:

- **Shown programme output (finding 4).** Accepted as a verbatim reconstruction of a real run's stdout.
  - `vector_retrieval.py` matches HEAD byte for byte. Its SHA-256 is ce90958b…40915, the same as the `files` pin in `docs/teaching/core-frameworks/vector-databases/native-evidence.json`.
  - `__main__` prints `json.dumps(run(args.data), indent=2)`. The dict that `run()` returns has the same key order as the receipt's `result`.
  - `json.dumps(result, indent=2)` of the receipt, plus print's newline, equals the shown `retrievalOutput` plus a newline, byte for byte. Separators and float reprs (6.501637273004235e-08, 0.9733333333333333, 1.0) match, and there are no control bytes (`recon.out.txt`).
  - The receipt records a real execution: its date, Python 3.12.14, NumPy 2.3.5 and the file pin. The qdrant-client 1.19.1 and Faiss 1.15.1 versions come from `design.md`.
  - Independent partial rerun here with only `qdrant_client` stubbed by an in-memory float32 cosine stand-in (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, Faiss 1.15.0). Six of seven keys are identical: the Faiss recalls 0.9733333333333333/1.0/1.0, the deletion count, the prefilter [F, A] and the rest. Every internal assertion passes, including Faiss fixed-centroid parity, RRF and the coarse lists.
  - The Qdrant score error cannot be reproduced without qdrant-client. The stand-in gives 1.2e-07, the same float32 order of magnitude.
  - The label states the run's environment honestly.
- **Numbers (`vdb_numbers.py`, computed independently).**
  - §1: the cosines are 0.994240, 0.989014 and 0.984955. 22-1 is removed, and 17-4 and 17-5 are returned.
  - §2: the values are 1, 5, 1/√2, 5/√34, 1 and 9. The exact-rational cosine ranking is D, F, B, then a three-way exact tie A = C = E at 1/√2. Filtering first gives F, A; filtering afterwards gives F. Under L2, A ranks first at 1.
  - §3 IVF: the lists, probes 1/2/3 and recall 1/2 → 1 are correct.
  - HNSW, checked with a separate heap implementation:
    - Layer 2 stays at a (20.29 vs 21.2).
    - Layer 1 moves a → c (4.36).
    - Layer 0 with ef = 2 keeps {d, c}. It visits a, b, c and d, and never t (0.64).
    - With ef = 3 it expands c, d, b, f and t, and returns t, d, f (f is 4.25).
    - b–f is the only edge between the two halves of the graph.
  - RRF: C 124/3843 ≈ 0.03227, B 1/31 ≈ 0.03226, A ≈ 0.01639, D ≈ 0.01587.
  - Practice 1 is correct.
  - Practice 2: P(≥3 | 150) = 0.57907. The smallest n is 418 (0.99015); 417 gives 0.98999.
  - Practice 3: the ceiling is 0.31, a gain of 2 per hundred.
  - The error bound 6.5×10⁻⁸ matches the receipt.
- **Every reachable lab state at 390, 768 and 1280.**
  - The metric lab has 15,606 states: 3 geometries × 2 access sets × every 0.1 step of both sliders. The candidate lab has 7,803 states.
  - In each state, the readout and every table row or card were compared with an independent model using exact integer arithmetic and alphabetical ties.
  - Each map's labels were tested against every line, rect edge or fill, circle and path, and against each other. The test also covered label size and labels drawn outside the map.
  - Each state was also checked for lab and page overflow, literal words and practice numbers.
  - Metric lab: 0 issues at every width. The zero-query cosine state shows "—" in the rank and score cells and states the reason once.
  - Candidate lab: no label, overflow or literal-word issues. 40 states per width differ from the model, and only at exact centroid ties (minor 1).
  - Practice numbers: "0.579" and "418" never appear. 0.31, 0.29, 0.96 and 0.9901 occur only as cosine scores of the six map records. That is not the practices' context, so they are not leaks. No lab state reaches Practice 1's B = (3, 1), and no lab has a tenant, precision or recall setup.
- **Static drawings.**
  - The record-path, HNSW and fusion figures have no overlapping, outside or undersized labels at any width. The smallest label is 14.58 px at 390 and 24 px at 768 and 1280.
  - The only checker hits are the §1 column heads "ID" and "vector", and at 390 the first payload line. Their glyph boxes touch the white trace outline by at most 0.7 px of descent area. In the header-free crop (`detail-points-390.png`) no stroke crosses a glyph.
  - Labs are unframed, with the eyebrow and title hidden. Controls sit directly under each map.
  - The largest control gap is the metric lab's Reset at 390. Its top is about 796 px below the map (bottom 866), within the 844 px screen. At 768 and 1280 every control is within 458 and 387 px.
  - Tables wrap, then become cards. At 390 every table is a card list, and no table overflows.
  - Page overflow is 0, and there are no console errors.
  - Only the two code blocks scroll sideways at 390: the programme by 4968 px and the output by 1442 px. This is the known shared code-block follow-up.
- **Text.**
  - `find-jsx-comma-text.mjs` on the four topic and lab files: no hits.
  - JSX line-break run-on scan: none.
  - Control bytes: none. The files are LF; "1–4" contains U+2060, a word joiner.
  - Rendered scan with every details element opened:
    - The only raw `_`, `^`, braces or backslash characters are in programme identifiers inside code spans.
    - No undefined, NaN, Infinity or null.
    - No banned revision words in learner text; "Authorization" is the only hit.
    - No "Practice N" presets.
  - Code-block file names are `vector_retrieval.py` and `vector_retrieval-output.txt`.
  - Minus signs in the drawings are U+2212.
  - All four practice solutions were read and are correct.
  - The §4 relevance paragraph states the principle. Practice 3 still requires the learner to see that a wider ef converges to exact search, so it is not a leak.
- **data-provenance.md** is shared with Data Processing, and that lesson's work edited it. Its current text is learner-facing and has no revision wording. The source, attribution and corrected-copy note are accurate. See minor 3.

Remaining minor items (none blocks closure):

1. **Centroid ties in `coarseRetrieval`** (`src/learn/data/vector-database-models.js`).
   - Centroid ordering compares float distances without the 1e-12 tie rule that `rankVectors` now uses.
   - At exact equidistant ties it picks a list by round-off, not by the alphabetical rule. This happens in 40 of 7,803 states. For example, with 1 probe at q = (0.6, 2.2) it searches L2, although L0 is equally near.
   - The readout stays self-consistent.
   - Fix: sort centroids, and the list assignment, with `Math.abs(d1 - d2) > 1e-12 ? d1 - d2 : id order`.
2. **Wording in `vector_retrieval.py`.**
   - The output key `boundary_fixture_prefilter` and the variable `fixture` appear in the shown stdout and the §5 prose.
   - The downloadable file's comments say "supplied centroids" and "quantizer was supplied; no training is claimed".
   - Fix, once qdrant-client is available:
     1. Rename the key and variable to `boundary_example_prefilter` and `example`, and write "given centroids".
     2. Drop "no training is claimed".
     3. Run the programme for real and re-pin its hash.
     4. Replace the shown block with that run's stdout.
   - This cannot be done honestly here without that run.
3. **Hold-out rule in `data-provenance.md`.**
   - The file says the Data Processing programmes hold out IDs divisible by five. `vector_retrieval.py` instead holds out zero-based positions divisible by five, which are row IDs 1, 6, 11 and so on.
   - The file describes its own lesson, but a reader following the §5 link could apply its rule to this programme.
   - Fix: add one clause in §5 ("holds out every fifth row, starting with row 1").
4. **Payload lines in the §1 record figure.** Each payload line ("access: public · v3") sits about as close to the next point's row as to its own. Optional fix: add space between the points so each payload line groups with its own point.
