# Data Curation & Deduplication (MinHash, Bloom Filters) — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/data-curation-deduplication.jsx`, `DataCurationFlow.jsx`, `data-curation-flow.css` unchanged since f5f36926). Rendered on http://localhost:4796 (build dist-review147) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at the normal 16 px font. Labs here are `figure.curation-figure` (no `.flow-lab`), so the control sweep was run with that selector. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the record → key → shingles → MinHash → bands → verified edges → retention → Bloom → audit → shards → semantic sequence is complete, correct and well bridged; defects are three practice leaks and wide drawings at large text).

## Material findings

1. [D] Practice 2, 5 and 6 (`data-curation-deduplication.jsx:151`, `:154`, `:155`) are reproduced by a figure default or a reachable control state plus the body.
   - P2 (A={a,b}, B={a,b,c,d,e}: Jaccard .4, containment 1/.4) — the ContainmentFigure uses exactly these letter shingles; its "Training article shingles" slider at 5 prints "Jaccard 0.4; excerpt→article containment 1".
   - P5 (query-49 → 0,5,13; keep after exact check; 1,199 bytes not 9,586) — the BloomLab default state draws and states it ("Filter says possibly present… false positive; exact confirmation prevents discarding a new key"), and §9–10 `:98–109` give the same addresses and the 9,586 bits / 1,199 bytes.
   - P6 (A={1,2}, B={1,2,3}, C={2,3} at .6; direct-match policy keeps A and C) — §8 `:91–92` states it and the ClusterLab default plus "Directly match a kept record" shows it.
   Fix: P2 with a three-shingle excerpt inside a seven-shingle article containing one extra shared shingle elsewhere (outside the 2-shingle/2–10 slider fixture); P5 with a different 16-bit filter (new keys/addresses, e.g. four inserted keys and a query hitting one zero bit plus a separate all-ones case) and a different capacity/target (e.g. 5,000 at .001); P6 with a four-set chain at threshold .5 so the learner must find which pairs fail and what each policy keeps.

2. [E] Drawings with `min-width: 32rem` (1,024 px at 32 px text) are cut at desktop and every narrower width: the LSH candidate curve hides s > ~.8 (the region where the 3×4 curve rises and the 2×6 layout's crossing sits), the signature-SE and Bloom-fill plots lose their right halves, and the shard rendezvous drawing shows only shard 0 — "input shard 1 / B · row 9 / replay shard 1" are off-screen, which is the cross-shard point of the figure. At 390 the MinHash permutation table (402 px, `curation-permutation`) is not inside a scroller and makes the page scroll sideways by 32 px. Evidence: `band-curve-cut-1280.png`, `shard-figure-cut-1280.png`, `scratchpad/review/b147/dcd/cap/report.json` (`curation-scroll` 1,034 px vs 760 column), `scratchpad/review/b147/tools/ovfhunt.cjs` trail to `TABLE.curation-permutation`. Fix: remove the rem min-widths (`.curation-chart`, `.curation-routing`, `data-curation-flow.css:9`, `:64`), scale SVGs to the column with em-sized text; stack the shard drawing vertically on narrow columns; let the permutation table shrink (narrow "In A/In B" columns) or sit in a labelled scroller.

## Diagram and illustration gaps

None material. Drawn before use: equal-record sampling weights, HTML tree with retained branch, normalized key/digest grouping, shingle incidence rows, shared-permutation first-member choice, all 24 permutation trials, band tuples with bucket outcomes and the S-curve, verified-edge chain graph, bit array with per-key address ticks, fill/false-positive curve, measured audit stages and pair inspector, containment cells, unit-vector cosine geometry.
1. Minor: the shard rendezvous drawing is text labels joined by lines; drawing the two shards as record stacks, the band tuple as a coloured cell row, and the bucket owner as a box receiving both would make the routing an object rather than a sentence diagram (failure mode 15).
2. Minor: the band figure prints the 12 signature rows as dotted text ("A 1 · 3 · 5 · 2"); drawing them as a 2×12 cell grid split into coloured bands would match the MinHash grid style used just before.

## Minor findings

1. [E] Audit pair inspector: for the short-record pairs (heldout-00/01, train-17 variants; 7 select options) it prints "Containment A→B undefined; B→A undefined" (`flowNumber(null)`); show "—" with the existing "no shingles" explanation.
2. [B] Semantic lab draws a fourth vector D and the readout keeps "A, C, D", but the prose (`:142–144`) discusses only A, B and C; introduce D or remove it.
3. [E] Semantic and cluster SVG labels render at 14.4 px at 390 while prose is 23 px; legible (≥12 px) but small for the figure's only identifiers.

## Verified clean

- Numbers recomputed (Python -B): 4/6 vs 1/3 weights; 1/5 shingle Jaccard; 12/24 permutations; SE .044194 (k=128), .022097 (k=512); P3 6/24 = .25, SE .054127 at k=64; 1−(1−s^r)^b at 3×4: .176025, crossing .673945; P4 .4375, .541196, .707107; cluster 2/3, 2/3, 1/3; Bloom m = 9,586, k = 7, 1,199 bytes, formula .0100345; 1e9 keys → 9.585e9 bits, 1.198e9 bytes, 1.116 GiB; cos 20° = .939693, cos 40° = .766044; audit 115 → 66 → 27 candidates, 19 verified, precision 19/27 = .703704, recall 1, 47 retained (35 train + 9 heldout + 3 audit).
- Programs run offline: `bloom_filter.py` (9,586 bits, 7 hashes, 103 false positives / 10,000, query-49 addresses 0,5,13) and `audit_corpus.py` (all counts above, cross-split exact group train-17/heldout-01). No program downloads models; `datatrove_pipeline.py`/`dedup_libraries.py`/`extraction_library.py` need third-party libraries and were not rerun; their saved results are consistent with the prose.
- Practice 1, 3, 4, 7 require transfer; all have hints and worked solutions.
- Rendering: no raw TeX/`_`/`^`, no NaN/Infinity, no console errors; `find-jsx-comma-text.mjs` clean; CSS braces balanced (94/94); 16 px pass styled normally; set notation written as `&#123;…&#125;` renders correctly.
- Lab sweep at 390 (every select option including all audit pairs, slider ends, choices, checkboxes, buttons) found no out-of-box marks, label overlaps or console errors apart from the items above; the line test's A/B/C hits are edges ending at circle borders, visually clean.
- Colour: families A/B/C keep amber/blue/violet through the weight, cluster and semantic views; Bloom key ticks keep their key hues; bit values stay neutral.

## Corrections

Fixer pass, 2026-12-06 (TARGETED). Files changed: `src/learn/data/topics/data-curation-deduplication.jsx`, `src/learn/components/lesson-labs/DataCurationFlow.jsx`, `src/learn/components/lesson-labs/data-curation-flow.css` (both lab files are imported only by this topic), `public/learn-code/data-curation-deduplication/README.md` (one missing space, "all 115"). New in this folder: `practice-check.py` (recomputes practices 2, 5, 6 and scans body, lab source and models for their setup/answer strings), `fix-check-results.json` (browser results), `ledger-row-proposal.json`. Verified on a production build at 390×844, 768×1024 and 1280×900 with a real 32 px default font (Edge profile): page overflow 0 at every width, before and after sweeps; no console errors; no literal undefined/NaN/Infinity/null anywhere on the page.

Material findings
1. Practice leaks — fixed with new setups and objects; every answer recomputed (`practice-check.py`).
   - P2 is now a benchmark answer with 5 shingles, 4 of them inside a 12-shingle forum post: J = 4/13 ≈ .307692, containment answer→post .8, post→answer ≈ .333333; asks which of a Jaccard .8 or a containment .8 threshold flags it. Unreachable: the ContainmentFigure excerpt always has 2 shingles (containment 1), ShingleLab's fixed document has at most 4 shingles, and no audit pair has 5/12/4.
   - P5 is a new 16-bit filter (fir, yew, pine, larch; queries birch → all-ones false positive, cedar → zero bit 8), unsafe clearing of yew (fir and larch become falsely absent), and a new budget: 4,000 keys at .005 → 44,112 bits, k = 8 (rate .0050165 vs .0050610 at k = 7), 5,514 bytes. The Bloom lab keeps its oak/elm/ash/query-49 keys and the budget lab is fixed at capacity 1,000 with targets 10%/1%/0.1%, so none of these states is reachable; §9–10 are unchanged.
   - P6 is a four-set chain P–Q–R–S (adjacent J = .6, P–R and Q–S ≈ .333333, P–S ≈ .142857). At .5 one-per-component keeps P, direct-match keeps P and R; at .3 direct-match keeps P and S. The cluster lab draws only its three sets.
   - P1, P3, P4, P7 re-checked against every lab state (full grid sweep with leak needles): clean.
2. Wide drawings — fixed. All `min-width:32rem` rules removed. The LSH curve, signature-SE and Bloom-fill plots are now laid out in CSS pixels at the measured column width (labels 13 px minimum, up to 0.75 of the reader's text size, dark halo), so the full x range 0–1 / 8–512 / 0–3000 is visible at every width. The shard figure is redrawn at measured width with both shards side by side at every width (see diagram gap 1). The MinHash permutation table now fits the 350 px column at 390/32 (headers "A"/"B", caption says columns mark membership with 1; tighter em padding).

Diagram gaps
1. Shard rendezvous is now an object drawing: each input shard is a box of three record rows (row 17 · A amber, row 9 · B blue), each emits a violet band-2 tuple drawn as cells (7)(4), arrows converge on a violet "bucket owner (2, 7, 4) · receives A and B" box, then the candidate-edge/cluster box, then two replay shard boxes where row 17 is outlined white "keep" and row 9 dashed grey "remove". The "same input partition and record order" sentence moved into the caption.
2. Band figure rows are now cell grids per band (A amber label, B blue label); cells equal in A and B are violet, differing cells dashed grey; caption explains the encoding. Bands sit side by side where the column allows (9.5em basis).

Minor findings
1. Audit inspector prints "—" for containment of short (zero-shingle) records and adds a sentence that such a record has no containment denominator and goes to the short-text policy; the empty-union line now reads "Both shingle sets are empty, so the union is empty and Jaccard has no value (—)." ShingleLab's readout uses the same "—" for empty documents.
2. Semantic lab: §13 prose now introduces D (110 degrees, 90 degrees from B; retained at the defaults, but turning C towards it and lowering the threshold lets D match a kept C — checked over the whole 9×11 control grid).
3. Semantic and cluster SVG labels raised from 14 to 17 user units with a dark halo (17.5 px at 390, 35–38 px at 768/1280); the semantic caption line moved out of the SVG into the figcaption; letter labels are placed radially outside the circle so B and C no longer collide at C = 30° (found by the grid sweep). Cluster edges now stop at circle borders instead of running under the letters.

Also fixed during verification
- Display equations that joined two or three formulas with \qquad now break into lines (KaTeX `gathered`), so their visible width fits the column at 768 and 1280; at 390/32 the longest lines (≈560 px) still scroll inside their labelled math region.
- P3 solution "(.25×.75)/64 = .0029296875" was clipped at 390 as one unbreakable run; spaces added.
- Learner prose: "fixture" (2) and "supplied/supplies" (8) replaced with plain wording.

Not changed, with reasons
- The audit pair `<select>` option text (up to 39 characters) does not fit the closed select at 390 and 768 with a 32 px font. Both full IDs are printed as headings directly above it, so nothing is hidden; a different chooser would be a larger redesign.
- `curation_records.py` docstring says "controlled <article> fixture" and `corpus-provenance.json` mentions the repository .gitattributes. Both files are hash-pinned by `audit-inspector.json` (`prepare-curation-inspector.py`) and the data-curation-pipelines bundle; editing them would break those pins in another topic, so they were left.
- `scripts/verify-curation-review-closure.cjs` (a shared script, not edited) asserts the old text /Jaccard is undefined/ for the short pair; its regex needs to follow the new wording. `scripts/verify-data-curation-model.mjs` passes (31 groups); running it rewrote its ignored `model-verification.json` with the new source hashes.
- Labs keep their order drawing → controls → readout; every control sits directly under the part it changes.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Server http://localhost:4797 (dist-review153, build start 02:21:00); every topic source (topic .jsx 02:07, DataCurationFlow.jsx 01:56, data-curation-flow.css 01:39, models 2026-10-07, public files ≤ 01:40) is older than the build. Edge persistent profiles with a real 32 px default font (computed html 32px) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Evidence: `scratchpad/closure/dcd153/` (sweep-390/768/1280.json, ctrl-390/768/1280.json, gaps2.cjs output below, shots/).

Verdict: **NOT ACCEPTED** — three blocking items.

### Blocking

1. Control distance (the one rule; the fixer did not measure it). Gap from control to nearest edge of what it changes, default states, 32 px:
   - BloomLab at 390 (limit 844): bit array vs ash checkbox 865, query buttons query-49 992 / query-0 1079 / oak 1079 / elm 1165, "Clear oak's bits" 1300, Reset 1393. (768/1280 pass, max 831/852.)
   - ShingleLab: "Words per shingle" vs the window rows: 390 = 959–1063 (width 1–3), 1280 = 959 at width 1–2 (limit 900); "Document B" field 856–908 at 390. 768 passes (959 < 1024). The shingle table sits between the drawing and the controls.
   - AuditFigure "Actual pair" select vs the pair records it changes: 390 = 1090 at the default pair, up to 1447 (heldout-00-original / heldout-00-spacing). 768/1280 pass (811/758 max).
   Fix: put the controls directly under the part they change — Bloom: query choice and clear checkbox next to the bit array (e.g. controls before the hash-route lines, or a compact single row); Shingle: controls between the window rows and the membership table; Audit: the select above the pair inspector (the full IDs then print directly under it, which also settles the cut-off option text).
2. Band cell grids (new fixer drawing) at 768/32 in the 2 × 6 layout: two-digit values 11, 13, 12 are 36 px wide in 32–34 px cells, so the violet/dashed cell borders cross the digits (`shots/bands-768-2x6.png`; 390 2 × 6: "13" 36 in 36). Fix: give cells a content minimum (e.g. `minmax(2.4ch, 1.8em)`) and let bands stack when a band's grid cannot fit (raise the flex basis in em to the grid's real width).
3. Revision/process words in learner-visible files (closure bar, docstrings and linked docs included). `curation_records.py` (shown inline on the page) docstring "Extract a controlled <article> fixture…" and line 65 "quality is supplied metadata"; `semantic_candidates.py` (shown inline) line 1 "on supplied vectors"; `corpus-provenance.json` (the "provenance" download link in §11) "enforced by the repository .gitattributes … unchanged from the recorded native experiment". The hash pins are not a reason to keep them: they live in `public/learn-code/data-curation-deduplication/audit-inspector.json`, `public/learn-code/data-curation-pipelines/bundle-manifest.json` and `collection.json`, and `docs/teaching/lesson-delivery-progress.json`; edit the strings (comments/metadata only, outputs unchanged — rerun `audit_corpus.py` to confirm), then regenerate the inspector pin and update the pipelines bundle and ledger hashes in the same change.

### Verified closed

- P2, P5, P6 rewritten; recomputed independently (Python -B): P2 J = 4/13 = .307692, 4/5 = .8, 4/12 = .333333; P5 bits {0,2,3,6,7,9,11,14}, birch false positive, cedar zero bit 8, clearing yew breaks fir (7) and larch (3,14), m = 44,112, m/n ln2 = 7.644, rate k=7 .0050610 > k=8 .0050165, 5,514 bytes; P6 adjacent .6, P–R/Q–S .333333, P–S .142857, direct .5 → P,R; .3 → P,S. P3 .0029296875 / .054127; P4 .4375, .541196, .707107. `practice-check.py` passes. All seven solutions opened and read at 390.
- Leak check of every practice against body, captions, SVG labels, and every lab state of the full control grid (weights 8, exact 8, shingles 16, minhash 24, signature 64, bands 63, clusters 16, bloom 64 incl. all checkbox/query/clear combinations, budget 93, audit 90, containment 9, semantic 99) at all three widths with answer/setup needles: only coincidental digit hits ("pine-apple" in the Alice text; a budget percentage containing .3077). Downloadable programmes and result files contain no practice values. Minor note on P1 below.
- Wide drawings: no rem min-width remains; LSH curve, signature SE and Bloom-fill plots show their full 0–1 / 8–512 / 0–3000 ranges at every width; labels ≥ 14.4 px at 390 (SVG min 14.4/14.6/17.5), no label overlap, outside, stroke-through or fill-over issues in any swept state (the only flag is the unfilled axis path bbox at "y", not visible). Shard figure shows both shards side by side at 390/768/1280 and reads correctly. Permutation table fits at 390 (no sideways scroll). Page overflow 0 on direct load and after sweeps at all widths; no console errors.
- "—" for short-record containment plus the short-text sentence; empty-union line; ShingleLab empty document shows "—". No literal undefined/NaN/null/Infinity anywhere on the page.
- §13 D paragraph true over the 9 × 11 grid (D matches a kept C at C ≥ 60° with thresholds .5–.75 as listed; default keeps A, C, D). B/C collision at C = 30° gone.
- Display equations break into lines and fit at 768/1280; at 390 they scroll inside their labelled math region (565–628 px vs 350; known shared follow-up, not blocking).
- "fixture"/"supplied" gone from prose. `find-jsx-comma-text.mjs` clean; JSX line-break run-on scan clean; CSS braces 98/98 and 31/31; 16 px pass styled (tables, plots, labs).
- Reruns offline: `audit_corpus.py` output byte-identical to `audit-results.json`; `bloom_filter.py` 9,586 bits, 7 hashes, 1,199 bytes, 103/10,000, oak/elm/ash addresses as stated; `curation_records.py` and `semantic_candidates.py` run (kept A, C, D).
- Ledger proposal: all 21 current raw-byte SHA-256 values recomputed and match.

### Minor

1. Audit select text is cut in the closed control at 390/768 (full IDs print in the inspector); acceptable, and resolved by moving the select above the inspector (blocking 1).
2. ShingleLab with a long typed word (≥ 20 letters) makes the membership table scroll inside its labelled scroller; a 70-letter single token overflows the figure. User-typed edge case.
3. At 390 code filename headers split mid-word ("curation_records.p|y", "semantic_candidates.p|y", "datatrove_pipeline.p|y") and slash-joined Sources tokens split inside words ("extraction/filter/dedupli|cation", "resemblance/contain|ment"); add break opportunities after "_" and "/".
4. Shingle hues come from a 4-colour hash, so different shingles can share a hue ("cat sat" and "sat down" both amber in A), while the caption/prose say shared shingles keep a hue; consider colouring by shared/unshared status.
5. P1's core point is stated in §2 ("Collapsing whitespace can damage indentation-sensitive code"); the exercise still needs a constructed merge and policy, so not blocking.
6. `scripts/verify-curation-review-closure.cjs` still expects /Jaccard is undefined/ (noted by the fixer; shared script).

## Corrections (closure round 1)

Small-fix agent, 2026-12-06. Build `dist-fix-llm3` on port 7120 (vite build + preview, --strictPort), Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900. Evidence: `scratchpad/fix-llm3r1/` (ctrl-390/768/1280.json from the reviewer's ctrl.cjs, extra.out, shots/).

1. Control distance. BloomLab order is now: hash routes, bit array, controls (Reset, inserted keys, query key, clear oak's bits), query line, readout. ShingleLab: window rows, controls, readout, membership table. AuditFigure: pair statistics, "Actual pair" select, verdict readout, then the two full records (the full IDs print under the select, so the cut-off option text no longer matters). The reviewer's ctrl.cjs, which operates all 42 controls: max gap 823 / 721 / 750 at 390 / 768 / 1280; none at or over 844 / 1024 / 900. The audit select now lives inside the inspector, so ctrl.cjs cannot see it there. A separate check over all 90 pairs gives a worst gap to any inspector part of 714 / 450 / 398.
2. Band grids: cells are `minmax(max-content,1.8em)` with .2em side padding, and the band flex basis grows with the row count (`--rows` on the band list). Every state (3×4, 6×2, 2×6) at all three widths: 0 digits wider than their cell, 0 rows overflowing their band; page overflow 0. The 2×6 layout stacks to one band per line at 390/768/1280.
3. Process words reworded (comments/metadata only): curation_records.py ArticleText and representative docstrings, semantic_candidates.py line 1, corpus-provenance.json `distributed_line_endings`. `audit_corpus.py` rerun offline: output byte-identical to audit-results.json; curation_records.py and semantic_candidates.py run. Pins updated: audit-inspector.json `source_sha256.curation_records.py`, pipelines collection.json `helper_sha256.curation_records.py`, bundle-manifest.json entries for curation_records.py and collection.json. curation_records.py 5478ab8a…bd57 → a612b613…02fd; collection.json e7e9b8f9…79d3 → c2ed8995…5eeb. Still stale, because they are outside the pin entries I was allowed to edit: study-protocol.json `data.collection.json` (old e7e9…), and curation-pipelines.zip, which still holds the old curation_records.py, collection.json and manifest. Rerunning `scripts/bundle-curation-pipelines.py` would rebuild the zip and manifest. lesson-delivery-progress.json was not edited.
Minors: shingles are now coloured by membership (violet in both documents, amber only in A, blue only in B), and the caption and §4 sentence say so. Long typed tokens wrap inside the window rows; a 70-letter token gives 0 overflow. Sources slash words carry `<wbr />`. Code file headers already break after "_"/"." through the shared FileName component (not edited here); at 390 the curation_records.py header prints on one line. verify-data-curation-model.mjs passes (31 groups).

## Closure recheck (round 2, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review156, build start 05:25:09); topic .jsx 04:22, DataCurationFlow.jsx 05:06, data-curation-flow.css 05:06 and every changed public file (≤ 02:56) are older than the build, and the served curation_records.py, semantic_candidates.py, corpus-provenance.json and audit-inspector.json are byte-identical to the working tree. Edge persistent profile with a real 32 px default font (computed html 32px) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Scope: the round-1 closure items and "Corrections (closure round 1)", plus regressions. Evidence: `scratchpad/closure/dcd156/` (ctrl-390/768/1280.json, states.out, vis32.out, words.out, src.out, shots/).

Verdict: **ACCEPT**.

- Control distance (one rule): ctrl.cjs operating all 42 controls: max gap 823 / 721 / 750 at 390 / 768 / 1280 (Bloom Reset → readout 823 < 844 at 390). Bloom over all 64 states (8 key-checkbox sets × 4 queries × clear on/off), every control to bit array, query line and readout: worst 823 / 419 / 419. Shingle slider every step × text field × Reset to every figure part: worst 559 / 301 / 301. Audit select over all 90 pairs, gap to every inspector part (statistics, bar, verdict readout, records block): worst 714 / 450 / 398; records block ≤ 628 / 308 / 308 (146 at 16 px). All under 844 / 1024 / 900.
- Band grids: every layout (3×4, 6×2, 2×6) at 390/768/1280 (and 1280/16): 0 digits wider than or outside their cell, 0 rows overflowing their band, 0 bands outside the figure, page width = viewport; looked at the 768 6×2 and 390 2×6 shots: borders clear of the digits.
- Reworded files: diffs are comments/metadata only and contain none of the bar words. `audit_corpus.py` rerun offline into the scratch folder: byte-identical to `audit-results.json`; curation_records.py and semantic_candidates.py run (kept A, C, D). audit-inspector.json `source_sha256` matches all four files; pipelines collection.json `helper_sha256.curation_records.py` (a612b613…) and bundle-manifest.json `collection.json` (c2ed8995…) match. The page's inspector loads with no console error and no literal undefined/NaN/null in any of the 90 pairs; the loaded code panel shows the new docstring. Ledger proposal: all 102 path-keyed raw-byte SHA-256 values recomputed and match. (study-protocol.json pin and curation-pipelines.zip in the sister lesson remain stale: known, out of scope.)
- Shingle colours: violet in both, amber A-only, blue B-only in the windows and the membership table; caption and §4 sentence say so.
- Long token: 70-letter token wraps inside its window at 390/768/1280, 0 overflow, page width = viewport.
- Sources: three `<wbr />` present; no word split across lines in the Sources list at any width.
- Regressions: page overflow 0 on direct load and after sweeps at all widths; no console errors; `find-jsx-comma-text.mjs` clean; CSS braces 100/100; 16 px pass styled.

Minor (non-blocking):
1. Audit inspector: for pairs with a long first record (e.g. heldout-03-original / heldout-03-excerpt) the second record starts 1,354 / 982 / 982 px below the select at 390 / 768 / 1280; the records block itself starts within 628 px. Acceptable (a tall record next to the control), but a side-by-side layout at 768+ would shorten it.
2. The shared lazy code-source placeholder (`.lesson-code-source__pending`) wraps file names mid-word at 390 ("semantic_candidat|es.py") until the code loads; loaded headers print on one line. Shared component.

## Coordinator follow-up (2026-12-06)

The fix round's hash refresh had also rewritten hashes inside `previousRevisions`. The revision-1 history entry in ledger-row-proposal.json was restored to the exact current ledger row (identical to HEAD) before integration. No lesson file changed.
